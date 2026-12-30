// /v1/file serves a file inline (a PDF previews); the download URL forces an attachment.
export function inlineFileUrl(baseUrl, path, token) {
	return `${baseUrl}file?${new URLSearchParams({ path, token })}`
}

// File types the browser previews or downloads better than an in-app viewer did.
export function opensInBrowser(name = '') {
	return /\.(pdf|docx?|wps|xlsx?|pptx?)$/i.test(name)
}
