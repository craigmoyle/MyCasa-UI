// Version to show on an app card: the image tag when it is a version number, else the image's own label.
export function appVersion({ image, image_version: label } = {}) {
	const tag = /:([^/:]+)$/.exec((image || '').split('@')[0])?.[1] || ''
	const version = /^v?\d+\.\d+/.test(tag) ? tag : label || (/^v?\d/.test(tag) ? tag : '')
	// Drop packaging suffixes: LinuxServer's -ls123 and the Ubuntu base in front of it.
	return version.replace(/(ubu\d+)?-ls\d+$/, '').replace(/^v(?=\d)/, '')
}
