import { expect, test, describe } from 'vitest'
import { parse } from 'yaml'
import { addTitleToYaml } from './composeYaml'

describe('addTitleToYaml', () => {
	test('adds a title from the first service and no external icon URL', () => {
		const out = parse(addTitleToYaml('services:\n  jellyfin:\n    image: jellyfin/jellyfin\n'))
		expect(out['x-casaos'].title.en_us).toBe('jellyfin')
		expect(out['x-casaos'].icon).toBe('')
	})

	test('keeps a file that already has x-casaos untouched', () => {
		const yaml = 'x-casaos:\n  icon: http://box/icon.png\nservices:\n  a:\n    image: a\n'
		expect(addTitleToYaml(yaml)).toBe(yaml)
	})

	test('no services: returns the document without x-casaos', () => {
		expect(parse(addTitleToYaml('services: {}\n'))['x-casaos']).toBeUndefined()
	})
})
