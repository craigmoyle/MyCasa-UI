import {describe, expect, it, vi} from 'vitest'
import {createMessageBusSocket} from './messageBusSocket.js'

function setup(token) {
	const handlers = {}
	const socket = {
		connected: false,
		connect: vi.fn(() => { socket.connected = true }),
		disconnect: vi.fn(() => { socket.connected = false }),
		io: {opts: {}, on: (ev, fn) => { handlers[ev] = fn }},
	}
	const io = vi.fn(() => socket)
	const store = {access_token: token}
	const storage = {getItem: (k) => store[k] ?? null}
	return {bus: createMessageBusSocket({io, storage}), io, socket, store, handlers}
}

describe('messageBusSocket', () => {
	it('creates the socket without auto connecting', () => {
		const {io} = setup('t1')
		expect(io).toHaveBeenCalledWith(expect.objectContaining({autoConnect: false, path: '/v2/message_bus/socket.io/'}))
	})

	it('does not connect without a token', () => {
		const {bus, socket} = setup(null)
		expect(bus.connect()).toBe(false)
		expect(socket.connect).not.toHaveBeenCalled()
	})

	it('connects with the token from storage as query', () => {
		const {bus, socket} = setup('t1')
		expect(bus.connect()).toBe(true)
		expect(socket.io.opts.query).toEqual({token: 't1'})
		expect(socket.connect).toHaveBeenCalledTimes(1)
	})

	it('connects after login (token appears later)', () => {
		const {bus, socket, store} = setup(null)
		bus.connect()
		store.access_token = 'fresh'
		bus.connect()
		expect(socket.io.opts.query).toEqual({token: 'fresh'})
		expect(socket.connect).toHaveBeenCalledTimes(1)
	})

	it('refreshes the query on reconnect_attempt', () => {
		const {bus, socket, store, handlers} = setup('old')
		bus.connect()
		store.access_token = 'new'
		handlers.reconnect_attempt()
		expect(socket.io.opts.query).toEqual({token: 'new'})
	})

	it('disconnects on logout and can reconnect', () => {
		const {bus, socket} = setup('t1')
		bus.connect()
		bus.disconnect()
		expect(socket.disconnect).toHaveBeenCalled()
		bus.connect()
		expect(socket.connect).toHaveBeenCalledTimes(2)
	})
})
