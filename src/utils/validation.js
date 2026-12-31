// The form rules the app uses. Each returns an error message, or '' when the value passes.
const isEmpty = (value) => value === undefined || value === null || String(value).trim() === ''

const PORT = /^((\d{1,3}\.){3}\d{1,3}(:\d{1,5}(-\d{1,5})?)?)$|^\d{1,5}(-\d{1,5})?$/

const RULES = {
	required: (value) => (isEmpty(value) ? 'This field is required' : ''),
	min: (value, length) => (String(value).length < Number(length) ? `This field must have more than ${length} characters` : ''),
	confirmed: (value, _, other) => (value !== other ? 'This field confirmation does not match' : ''),
	ContainerName: (value) => (/^[a-z0-9A-Z\-_]+$/.test(value) && value.length <= 32 ? '' : 'Name must be a string of numbers, letters, underscores, or hyphens(0~9,a~zA~Z,_,-).'),
	yaml_port: (value) => (PORT.test(String(value)) ? '' : 'The field mast be a valid docker-compose port'),
	// The parameter is the answer to "is the port in use?", worked out by the form.
	not_in_ports: (value, inUse) => (inUse === 'false' ? '' : 'The port is used by other services'),
}

// `rules` is "name|name:param". valueOf(vid) reads another field, for confirmed:<vid>.
export function validate(value, rules, valueOf = () => undefined) {
	for (const rule of String(rules || '').split('|').filter(Boolean)) {
		const [name, param] = rule.split(':')
		// Only "required" looks at an empty value.
		if (name !== 'required' && isEmpty(value)) continue
		const message = RULES[name](value, param, name === 'confirmed' ? valueOf(param) : undefined)
		if (message) return message
	}
	return ''
}
