// v-page-fullscreen="on": while on, the element lives in <body> so a transformed pop-up cannot clip it.
// (A directive, not <Teleport>: it moves a component root without wrapping the template.)
function apply(el, on) {
	if (on && !el.pagePlaceholder) {
		el.pagePlaceholder = document.createComment('page-fullscreen')
		el.replaceWith(el.pagePlaceholder)
		document.body.appendChild(el)
	} else if (!on && el.pagePlaceholder) {
		el.pagePlaceholder.replaceWith(el)
		el.pagePlaceholder = null
	}
}

export default {
	updated: (el, { value }) => apply(el, value),
	unmounted(el) {
		if (el.pagePlaceholder) el.remove()
	},
}
