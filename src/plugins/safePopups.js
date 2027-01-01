// Buefy renders a pop-up's `message` as HTML, and messages carry app titles, file names and server errors.
import DOMPurify from 'dompurify'

const sanitize = (html) => DOMPurify.sanitize(html, { ADD_ATTR: ['target'], FORBID_TAGS: ['style', 'form'] })

export function cleanPopup(params) {
	if (typeof params === 'string') return sanitize(params)
	if (typeof params?.message === 'string') return { ...params, message: sanitize(params.message) }
	return params
}

const METHODS = { toast: ['open'], snackbar: ['open'], notification: ['open'], dialog: ['open', 'alert', 'confirm', 'prompt'] }

// install after Buefy: wraps every way of opening one
export default {
	install(app) {
		const buefy = app.config.globalProperties.$buefy
		for (const [kind, methods] of Object.entries(METHODS)) {
			for (const method of methods) {
				const original = buefy[kind]?.[method]
				if (original) buefy[kind][method] = (params) => original.call(buefy[kind], cleanPopup(params))
			}
		}
	},
}
