import { describe, expect, test, vi } from 'vitest'
import { addTouchScroll } from './touchScroll.js'

// 10 rows of 16px, 100 lines of scrollback, scrolled to the bottom
function setup(mouseTrackingMode = 'none') {
	const handlers = {}
	const buffer = { viewportY: 100, baseY: 100 }
	const term = {
		rows: 10,
		modes: { mouseTrackingMode },
		buffer: { active: buffer },
		element: {
			addEventListener: (type, fn) => { handlers[type] = fn },
			querySelector: () => ({ offsetHeight: 160 }),
		},
		scrollLines: vi.fn((n) => { buffer.viewportY = Math.min(100, Math.max(0, buffer.viewportY + n)) }),
	}
	addTouchScroll(term)
	const touch = (type, pageY) => {
		const event = { touches: [{ pageY }], preventDefault: vi.fn() }
		handlers[type](event)
		return event
	}
	return { term, touch }
}

describe('touch scrolling in the terminal', () => {
	test('a drag down moves back through the scrollback, part rows adding up', () => {
		const { term, touch } = setup()
		touch('touchstart', 100)
		expect(touch('touchmove', 110).preventDefault).toHaveBeenCalled()
		expect(term.scrollLines).not.toHaveBeenCalled()
		touch('touchmove', 140)
		expect(term.scrollLines).toHaveBeenCalledWith(-2)
	})
	test('at the end of the scrollback the drag is left to the page', () => {
		const { touch } = setup()
		touch('touchstart', 100)
		expect(touch('touchmove', 60).preventDefault).not.toHaveBeenCalled()
	})
	test('programs that track the mouse keep their touches', () => {
		const { term, touch } = setup('vt200')
		touch('touchstart', 100)
		expect(touch('touchmove', 200).preventDefault).not.toHaveBeenCalled()
		expect(term.scrollLines).not.toHaveBeenCalled()
	})
})
