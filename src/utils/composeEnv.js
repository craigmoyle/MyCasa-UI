/**
 * Compose values as the app form shows and writes them. The YAML is a compose file, where `$$` means `$`: the form shows
 * the literal value and writes it back escaped.
 */
export const unescapeDollars = value => String(value).replace(/\$\$/g, '$')

export const escapeDollars = value => String(value).replace(/\$/g, '$$$$')

// the variables CasaOS fills in (AppManagement); WEBUI_PORT is chosen at install
const CASAOS = '(?:AppID|PUID|PGID|TZ|DefaultUserName|DefaultPassword|WEBUI_PORT)'
const VARIABLE_OR_DOLLAR = new RegExp(`\\$\\{${CASAOS}(?::?[-?+][^}]*)?\\}|\\$${CASAOS}\\b|\\$`, 'g')

// Install: a `$` is literal too, except a reference to a CasaOS variable (store apps use them).
export const escapeInstallDollars = value => String(value).replace(VARIABLE_OR_DOLLAR, match => match === '$' ? '$$' : match)

export function parseEnvironment(environment) {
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
		return { container, host: unescapeDollars(value) }
	})
}

export function formatEnvironment(rows, { escape = String } = {}) {
	return rows
		.filter(row => row.container || row.host)
		.map((row) => {
			if (row.noValue && !row.host)
				return row.container
			return `${row.container}=${escape(row.host)}`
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
