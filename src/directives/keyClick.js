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

// A b-dropdown opened from the keyboard: focus goes into the menu (append-to-body puts it far away in the Tab order)
// and back to the trigger when it closes. Use on @active-change.
export function menuFocus(dropdown, open) {
	const { dropdownMenu: menu, trigger } = dropdown.$refs
	const focused = document.activeElement
	if (open) {
		if (!trigger.contains(focused) || !focused.matches(':focus-visible')) return
		menu.addEventListener('keydown', menuKeydown)
		setTimeout(() => focusFirstItem(menu))
	} else if (menu.contains(focused)) {
		trigger.querySelector('[data-key-click], button')?.focus()
	}
}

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
		// on release: pressing now would hand this key's keyup to the dialog the item opens, which submits it
		target.addEventListener('keyup', () => target.click(), { once: true })
	}
}
