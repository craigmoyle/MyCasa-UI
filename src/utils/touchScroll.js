// xterm 6 dropped the touch scrolling that xterm 4 had: without this a finger cannot reach the scrollback.
export function addTouchScroll(term) {
	let lastY = 0
	let rest = 0
	term.element.addEventListener('touchstart', (event) => {
		lastY = event.touches[0].pageY
		rest = 0
	}, { passive: true })
	term.element.addEventListener('touchmove', (event) => {
		if (term.modes.mouseTrackingMode !== 'none') return
		const delta = lastY - event.touches[0].pageY
		lastY = event.touches[0].pageY
		const { viewportY, baseY } = term.buffer.active
		// at either end the drag scrolls the page instead
		if (delta < 0 ? viewportY === 0 : viewportY === baseY) return
		event.preventDefault()
		const rowHeight = term.element.querySelector('.xterm-screen').offsetHeight / term.rows
		rest += delta
		const lines = Math.trunc(rest / rowHeight)
		if (lines) {
			term.scrollLines(lines)
			rest -= lines * rowHeight
		}
	}, { passive: false })
}
