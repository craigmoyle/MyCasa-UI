// Vue 2 habits that build fine under Vue 3 and fail silently when the code runs.
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'

const sources = (dir) => readdirSync(dir).flatMap((name) => {
	const path = join(dir, name)
	return statSync(path).isDirectory() ? sources(path) : /\.(vue|js|mjs)$/.test(name) && !name.endsWith('.spec.js') ? [path] : []
})

describe('no Vue 2 leftovers', () => {
	test.each([
		['event.target._value holds the bound value, not what was typed', /\._value\b/],
		['$set and $delete are gone', /this\.\$(set|delete)\(/],
		['beforeDestroy and destroyed never run', /^\s*(beforeDestroy|destroyed)\s*\(/m],
		['.native listeners are ignored', /@[\w:-]+(\.\w+)*\.native\b/],
		['parent: on a pop-up breaks it', /\bparent:\s*this\b/],
		['template filters are gone', /\{\{[^}|]*[^|]\|\s*[a-zA-Z]+\s*\}\}/],
	])('%s', (_, pattern) => {
		expect(sources('src').filter((file) => pattern.test(readFileSync(file, 'utf8')))).toEqual([])
	})
})

// Vue 3 evaluates v-if before v-for on the same element, so the condition cannot see the loop variable.
describe('v-if with v-for', () => {
	test('is not put on one element', () => {
		const tags = /<[\w-]+(?:\s+[^\s"'>/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'))?)*\s*\/?>/g
		const both = sources('src').filter((file) => file.endsWith('.vue')).filter((file) =>
			(readFileSync(file, 'utf8').match(tags) || []).some((tag) => /\sv-for=/.test(tag) && /\sv-if=/.test(tag)))
		expect(both).toEqual([])
	})
})
