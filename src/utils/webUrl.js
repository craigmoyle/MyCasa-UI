// An address taken from app data or the address bar, only if it is a web page: `javascript:` and the like
// would run as the dashboard. Returns null for anything else.
export function webUrl(address) {
	try {
		const url = new URL(address, window.location.href)
		return ['http:', 'https:'].includes(url.protocol) ? url.href : null
	} catch {
		return null
	}
}
