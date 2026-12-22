/**
 * Compose values as the app form shows and writes them. `escaped`: the YAML is the server's compose file (Settings),
 * where `$$` means `$`; the form shows the literal value and writes it back escaped.
 */
export const unescapeDollars = value => String(value).replace(/\$\$/g, '$')

export const escapeDollars = value => String(value).replace(/\$/g, '$$$$')

export function parseEnvironment(environment, { escaped = false } = {}) {
	const list = Array.isArray(environment)
		? environment.map((item) => {
			// only the first `=` separates: values contain `=` (base64, URLs)
			const at = String(item).indexOf('=')
			return at < 0 ? [String(item)] : [item.slice(0, at), item.slice(at + 1)]
		})
		: Object.entries(environment || {})

	return list.map(([container, value]) => {
		// no value (not the same as an empty one): compose takes it from the host
		if (value === undefined || value === null)
			return { container, host: '', noValue: true }
		return { container, host: escaped ? unescapeDollars(value) : String(value) }
	})
}

export function formatEnvironment(rows, { escaped = false } = {}) {
	return rows
		.filter(row => row.container || row.host)
		.map((row) => {
			if (row.noValue && !row.host)
				return row.container
			return `${row.container}=${escaped ? escapeDollars(row.host) : row.host}`
		})
}

// `host[:container[:permissions]]`: the permissions stay with the container path
export function parseDevice(item) {
	const [host, ...rest] = item.split(':')
	return { host, container: rest.join(':') }
}

export function formatDevice({ host, container }) {
	return container ? `${host}:${container}` : host
}
