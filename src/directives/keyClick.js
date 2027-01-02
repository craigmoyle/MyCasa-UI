// v-key-click: keyboard use of an element that only listens for clicks: Tab reaches it, Enter and Space press it.
function onKeydown(event) {
	const el = event.currentTarget
	// a control inside (checkbox, menu button) handles its own keys
	if (event.target !== el || (event.key !== 'Enter' && event.key !== ' ')) return
	event.preventDefault()
	if (!event.repeat && el.getAttribute('aria-disabled') !== 'true') el.click()
}

export default {
	mounted(el) {
		el.setAttribute('tabindex', '0')
		el.setAttribute('role', 'button')
		// an attribute, not a class: Vue rewrites `class` when a binding changes
		el.setAttribute('data-key-click', '')
		el.addEventListener('keydown', onKeydown)
	},
}

// An open drop-down menu: Tab stays in it, and Enter and Space also press its link items.
const items = (menu) => [...menu.querySelectorAll('button:not([disabled]), a.dropdown-item')].filter((el) => el.style.display !== 'none')

export const focusFirstItem = (menu) => items(menu)[0]?.focus({ preventScroll: true })

export function menuKeydown(event) {
	const { key, target } = event
	if (key === 'Enter' && event.repeat) {
		event.preventDefault()
	} else if (key === 'Tab') {
		event.preventDefault()
		const list = items(event.currentTarget)
		const next = list.indexOf(target) + (event.shiftKey ? -1 : 1)
		list[(next + list.length) % list.length]?.focus()
	} else if ((key === 'Enter' || key === ' ') && target.matches('a.dropdown-item')) {
		event.preventDefault()
		target.click()
	}
}
