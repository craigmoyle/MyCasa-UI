// v-dompurify-html="html": innerHTML that has always been through DOMPurify. `:markdown` allows full article markup.
import DOMPurify from 'dompurify'

const CONFIG = {
	default: { ALLOWED_ATTR: ['target', 'href'] },
	// App descriptions and tips: normal HTML (images, tables), links may open a new tab.
	markdown: { ADD_ATTR: ['target'] },
}

function render(el, { value, arg }) {
	el.innerHTML = DOMPurify.sanitize(value ?? '', CONFIG[arg || 'default'])
}

export default {
	inserted: render,
	update(el, binding) {
		if (binding.value !== binding.oldValue) render(el, binding)
	},
}
