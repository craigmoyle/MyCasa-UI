// POSIX path.join, which webpack used to polyfill: the file dialogs build the new path with it.
export function joinPath(...segments) {
	const joined = segments.filter(Boolean).join('/')
	const absolute = joined.startsWith('/')
	const parts = []
	for (const part of joined.split('/')) {
		if (part === '' || part === '.') continue
		if (part !== '..') parts.push(part)
		else if (parts.length && parts[parts.length - 1] !== '..') parts.pop()
		else if (!absolute) parts.push('..')
	}
	const result = parts.join('/') || (absolute ? '' : '.')
	const trailing = joined.endsWith('/') && parts.length ? '/' : ''
	return (absolute ? '/' : '') + result + trailing
}
