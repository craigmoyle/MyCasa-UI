// v-page-fullscreen="on": while on, the element lives in <body> so a transformed pop-up cannot clip it.
// Vue 3's <Teleport :disabled> replaces this.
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
	update: (el, { value }) => apply(el, value),
	unbind(el) {
		if (el.pagePlaceholder) el.remove()
	},
}
