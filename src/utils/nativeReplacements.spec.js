// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest'
import pageFullscreen from '../directives/pageFullscreen.js'
import sanitizedHtml from '../directives/sanitizedHtml.js'
import { createSocketsMixin } from '../plugins/sockets.js'
import { createEmitter } from './emitter.js'
import { formatTime } from './formatTime.js'

const render = (value, arg) => {
	const el = document.createElement('div')
	sanitizedHtml.mounted(el, { value, arg })
	return el.innerHTML
}
const attack = '<p onclick="x()"><img src=x onerror=alert(1)><script>alert(1)</script><a href="javascript:alert(1)">j</a><a href="https://a.b" target="_blank">ok</a></p>'

describe('sanitised HTML', () => {
	test.each([undefined, 'markdown'])('strips scripts (%s)', (arg) => {
		const html = render(attack, arg)
		expect(html).not.toMatch(/onerror|onclick|<script|javascript:/)
		expect(html).toContain('<a href="https://a.b" target="_blank">ok</a>')
	})
	test('only the markdown variant keeps images', () => {
		expect(render('<img src="https://a.b/i.png">')).toBe('<img>')
		expect(render('<img src="https://a.b/i.png">', 'markdown')).toBe('<img src="https://a.b/i.png">')
	})
	test('renders nothing for no value, and re-renders only on change', () => {
		expect(render(undefined)).toBe('')
		const el = document.createElement('div')
		sanitizedHtml.updated(el, { value: '<p>a</p>', oldValue: 'x' })
		sanitizedHtml.updated(el, { value: '<p>b</p>', oldValue: '<p>b</p>' })
		expect(el.innerHTML).toBe('<p>a</p>')
	})
})

describe('event bus', () => {
	test('delivers, removes one or all listeners, and survives a throwing one', () => {
		const bus = createEmitter()
		const a = vi.fn()
		const b = vi.fn()
		vi.spyOn(console, 'error').mockImplementation(() => {})
		bus.$on('e', () => {
			throw new Error('x')
		})
		bus.$on('e', a)
		bus.$on('e', b)
		bus.$emit('e', 1, 2)
		expect(a).toHaveBeenCalledWith(1, 2)
		bus.$off('e', a)
		bus.$emit('e')
		expect(a).toHaveBeenCalledTimes(1)
		expect(b).toHaveBeenCalledTimes(2)
		bus.$off('e')
		bus.$emit('e')
		expect(b).toHaveBeenCalledTimes(2)
	})
})

describe('socket option', () => {
	test('listens with the component as this, and only removes its own listeners', () => {
		const socket = { on: vi.fn(), off: vi.fn() }
		const mixin = createSocketsMixin(socket)
		const seen = []
		const vm = { name: 'vm', $options: { sockets: { 'app:end'() { seen.push(this.name) } } } }
		mixin.created.call(vm)
		const [event, fn] = socket.on.mock.calls[0]
		fn()
		expect([event, seen]).toEqual(['app:end', ['vm']])
		mixin.beforeUnmount.call(vm)
		expect(socket.off).toHaveBeenCalledWith('app:end', fn)
	})
})

describe('clock', () => {
	test.each([
		[0, 5, '00:05', '12:05 AM'],
		[12, 0, '12:00', '12:00 PM'],
		[14, 9, '14:09', '2:09 PM'],
	])('%i:%i', (h, m, long, short) => {
		const date = new Date(2026, 0, 1, h, m)
		expect([formatTime(date, false), formatTime(date, true)]).toEqual([long, short])
	})
})

describe('full-window element', () => {
	test('moves to the body and back, and is removed if destroyed while there', () => {
		document.body.innerHTML = '<div id="modal"><i></i><div id="card"></div><b></b></div>'
		const modal = document.getElementById('modal')
		const card = document.getElementById('card')
		pageFullscreen.updated(card, { value: true })
		pageFullscreen.updated(card, { value: true })
		expect(card.parentNode).toBe(document.body)
		pageFullscreen.updated(card, { value: false })
		expect([...modal.children].map((e) => e.tagName)).toEqual(['I', 'DIV', 'B'])
		pageFullscreen.updated(card, { value: true })
		pageFullscreen.unmounted(card)
		expect(card.isConnected).toBe(false)
	})
})
