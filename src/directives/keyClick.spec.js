// @vitest-environment jsdom
import { describe, expect, test, vi } from 'vitest'
import keyClick, { focusFirstItem, menuKeydown } from './keyClick.js'

const press = (el, key, extra = {}) => {
	const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true, ...extra })
	el.dispatchEvent(event)
	return event
}

function tile() {
	const el = document.createElement('div')
	el.innerHTML = '<input type="checkbox">'
	document.body.replaceChildren(el)
	const clicked = vi.fn()
	keyClick.mounted(el)
	el.addEventListener('click', clicked)
	return { el, clicked }
}

describe('v-key-click', () => {
	test('makes the element a focusable button', () => {
		const { el } = tile()
		expect([el.getAttribute('tabindex'), el.getAttribute('role'), el.hasAttribute('data-key-click')]).toEqual(['0', 'button', true])
	})
	test.each(['Enter', ' '])('"%s" clicks once and does not scroll', (key) => {
		const { el, clicked } = tile()
		expect(press(el, key).defaultPrevented).toBe(true)
		expect(clicked).toHaveBeenCalledTimes(1)
	})
	test('ignores other keys, a held key and a disabled element', () => {
		const { el, clicked } = tile()
		press(el, 'a')
		press(el, 'Enter', { repeat: true })
		el.setAttribute('aria-disabled', 'true')
		press(el, 'Enter')
		expect(clicked).not.toHaveBeenCalled()
	})
	test('a key on a control inside does not press the tile', () => {
		const { el, clicked } = tile()
		expect(press(el.firstChild, ' ').defaultPrevented).toBe(false)
		expect(clicked).not.toHaveBeenCalled()
	})
})

describe('keys in a drop-down menu', () => {
	function menu() {
		const el = document.createElement('div')
		el.innerHTML = '<a class="dropdown-item" tabindex="0">a</a><button disabled>b</button><a class="dropdown-item" tabindex="0" style="display: none">c</a><button>d</button>'
		document.body.replaceChildren(el)
		el.addEventListener('keydown', menuKeydown)
		return { el, first: el.children[0], last: el.children[3] }
	}
	test('Tab stays in the menu and skips disabled and hidden items', () => {
		const { el, first, last } = menu()
		focusFirstItem(el)
		expect(document.activeElement).toBe(first)
		press(first, 'Tab')
		expect(document.activeElement).toBe(last)
		press(last, 'Tab')
		expect(document.activeElement).toBe(first)
		press(first, 'Tab', { shiftKey: true })
		expect(document.activeElement).toBe(last)
	})
	test('Enter and Space press a link item; a real button is left to the browser', () => {
		const { first, last } = menu()
		const onLink = vi.fn()
		const onButton = vi.fn()
		first.addEventListener('click', onLink)
		last.addEventListener('click', onButton)
		press(first, 'Enter')
		press(first, ' ')
		expect(press(last, 'Enter').defaultPrevented).toBe(false)
		expect(onLink).toHaveBeenCalledTimes(2)
		expect(onButton).not.toHaveBeenCalled()
		// a held Enter does not run through the menu that just opened
		expect(press(last, 'Enter', { repeat: true }).defaultPrevented).toBe(true)
	})
})
