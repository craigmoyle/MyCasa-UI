import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createMessageBusSocket} from './messageBusSocket.js'

let sockets
class FakeWebSocket {
	constructor(url) {
		this.url = url
		this.close = vi.fn()
		sockets.push(this)
	}
	open() { this.onopen() }
	drop() { this.onclose() }
	send(data) { this.onmessage({data}) }
}

function setup(token) {
	const store = {access_token: token}
	const storage = {getItem: (k) => store[k] ?? null}
	const bus = createMessageBusSocket({WebSocket: FakeWebSocket, storage, baseUrl: () => 'ws://nas'})
	return {bus, store, socket: bus.socket}
}
const last = () => sockets.at(-1)
const message = (Name, Properties = {}) => JSON.stringify({SourceID: 's', Name, Properties, Timestamp: 1})

beforeEach(() => { sockets = []; vi.useFakeTimers() })
afterEach(() => vi.useRealTimers())

describe('messageBusSocket', () => {
	it('opens nothing until asked, and not without a token', () => {
		const {bus} = setup(null)
		expect(sockets).toHaveLength(0)
		expect(bus.connect()).toBe(false)
		expect(sockets).toHaveLength(0)
	})

	it('connects to the stream with the token, once', () => {
		const {bus} = setup('a b&c')
		expect(bus.connect()).toBe(true)
		bus.connect()
		last().open()
		bus.connect()
		expect(sockets.map((s) => s.url)).toEqual(['ws://nas/v2/message_bus/stream?token=a%20b%26c'])
	})

	it('dispatches by Name to every listener with the whole message', () => {
		const {bus, socket} = setup('t')
		const a = vi.fn(), b = vi.fn(), other = vi.fn()
		socket.on('app:update-end', a)
		socket.on('app:update-end', b)
		socket.on('app:update-error', other)
		bus.connect()
		last().send(message('app:update-end', {'app:name': 'x'}))
		expect(a).toHaveBeenCalledWith({SourceID: 's', Name: 'app:update-end', Properties: {'app:name': 'x'}, Timestamp: 1})
		expect(b).toHaveBeenCalledTimes(1)
		expect(other).not.toHaveBeenCalled()
	})

	it('off removes only that listener', () => {
		const {bus, socket} = setup('t')
		const a = vi.fn(), b = vi.fn()
		socket.on('e', a)
		socket.on('e', b)
		socket.off('e', a)
		socket.off('never-registered', a)
		bus.connect()
		last().send(message('e'))
		expect(a).not.toHaveBeenCalled()
		expect(b).toHaveBeenCalledTimes(1)
	})

	it('ignores frames that are not a message', () => {
		const {bus, socket} = setup('t')
		const a = vi.fn()
		socket.on('e', a)
		bus.connect()
		expect(() => ['nope', 'null', '{}'].forEach((f) => last().send(f))).not.toThrow()
		expect(a).not.toHaveBeenCalled()
	})

	it('reconnects with a freshly read token', () => {
		const {bus, store} = setup('old')
		bus.connect()
		store.access_token = 'new'
		last().drop()
		vi.advanceTimersByTime(1000)
		expect(sockets).toHaveLength(2)
		expect(last().url).toMatch(/token=new$/)
	})

	it('backs off up to 10s and starts over after a successful open', () => {
		const {bus} = setup('t')
		bus.connect()
		for (const delay of [1000, 2000, 4000, 8000, 10000, 10000]) {
			const n = sockets.length
			last().drop()
			vi.advanceTimersByTime(delay - 1)
			expect(sockets).toHaveLength(n)
			vi.advanceTimersByTime(1)
			expect(sockets).toHaveLength(n + 1)
		}
		last().open()
		last().drop()
		vi.advanceTimersByTime(1000)
		expect(sockets).toHaveLength(8)
	})

	it('connect() while waiting to retry connects at once, without a second socket later', () => {
		const {bus} = setup('t')
		bus.connect()
		last().drop()
		bus.connect()
		expect(sockets).toHaveLength(2)
		vi.advanceTimersByTime(60000)
		expect(sockets).toHaveLength(2)
	})

	it('does not reconnect after disconnect, until connect() again', () => {
		const {bus, socket} = setup('t')
		const a = vi.fn()
		socket.on('e', a)
		bus.connect()
		const first = last()
		bus.disconnect()
		expect(first.close).toHaveBeenCalled()
		first.onclose?.()
		first.onmessage?.({data: message('e')})
		vi.advanceTimersByTime(60000)
		expect(sockets).toHaveLength(1)
		expect(a).not.toHaveBeenCalled()
		bus.connect()
		expect(sockets).toHaveLength(2)
	})

	it('cancels a pending retry on disconnect', () => {
		const {bus} = setup('t')
		bus.connect()
		last().drop()
		bus.disconnect()
		vi.advanceTimersByTime(60000)
		expect(sockets).toHaveLength(1)
	})

	it('opens a fresh socket when the page comes back into view, but not one that was never wanted', () => {
		const page = Object.assign(new EventTarget(), {visibilityState: 'visible'})
		const bus = createMessageBusSocket({WebSocket: FakeWebSocket, storage: {getItem: () => 't'}, baseUrl: () => 'ws://nas', page})
		const show = (state) => { page.visibilityState = state; page.dispatchEvent(new Event('visibilitychange')) }
		show('visible')
		expect(sockets).toHaveLength(0)
		bus.connect()
		last().open()
		show('hidden')
		expect(sockets).toHaveLength(1)
		show('visible')
		expect(sockets).toHaveLength(2)
		expect(sockets[0].close).toHaveBeenCalled()
		bus.disconnect()
		show('visible')
		expect(sockets).toHaveLength(2)
	})
})
