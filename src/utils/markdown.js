import { marked } from 'marked'

const renderer = new marked.Renderer()
const link = renderer.link
// Links open in a new tab so they never replace the dashboard.
renderer.link = function (...args) {
	return link.apply(this, args).replace('<a ', '<a target="_blank" rel="noopener noreferrer" ')
}

// The result is not sanitised: always show it through v-dompurify-html.
export function renderMarkdown(source) {
	return marked.parse(source || '', { renderer, breaks: true })
}
