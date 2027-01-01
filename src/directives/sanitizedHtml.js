// v-dompurify-html="html": innerHTML that has always been through DOMPurify. `:markdown` allows full article markup.
import DOMPurify from 'dompurify'

const CONFIG = {
	default: { ALLOWED_ATTR: ['target', 'href'] },
	// App descriptions and tips: normal HTML (images, tables), links may open a new tab.
	// no forms or page styles: a description must not be able to draw a fake password prompt
	markdown: { ADD_ATTR: ['target'], FORBID_TAGS: ['style', 'form', 'input', 'button', 'textarea', 'select'], FORBID_ATTR: ['style'] },
}

function render(el, { value, arg }) {
	el.innerHTML = DOMPurify.sanitize(value ?? '', CONFIG[arg || 'default'])
}

export default {
	mounted: render,
	updated(el, binding) {
		if (binding.value !== binding.oldValue) render(el, binding)
	},
}
