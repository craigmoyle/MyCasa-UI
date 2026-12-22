import { parse, stringify } from 'yaml'

/**
 * Add a minimal `x-casaos` block (title only) to a compose file that has none.
 * The icon stays empty on purpose: the UI shows its bundled default app icon and
 * the browser makes no request to an external icon host.
 */
export function addTitleToYaml(yaml) {
	const yamlObj = parse(yaml)
	if (yamlObj['x-casaos'] !== undefined)
		return yaml

	const serviceName = Object.keys(yamlObj.services)[0]
	if (serviceName === undefined)
		return stringify(yamlObj)
	yamlObj['x-casaos'] = { title: { en_us: serviceName }, icon: '' }
	return stringify(yamlObj)
}
