import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { nearest, snapPositions } from './carousel.js'

describe('carousel positions', () => {
	test('stop once the last slide is in view (4 slides, 2 per view)', () => {
		expect(snapPositions([0, 500, 1000, 1500], 1000)).toEqual([0, 500, 1000])
	})
	test('one position when everything fits, or the carousel is hidden or empty', () => {
		expect(snapPositions([0, 500], 0)).toEqual([0])
		expect(snapPositions([], -10)).toEqual([0])
	})
	test('ignores sub-pixel differences at the end', () => {
		expect(snapPositions([0, 500, 1001], 1000)).toEqual([0, 500, 1000])
		expect(snapPositions([0, 999.5, 1500], 1000)).toEqual([0, 999.5])
	})
	test('picks the nearest position', () => {
		expect(nearest([0, 500, 1000], 240)).toBe(0)
		expect(nearest([0, 500, 1000], 760)).toBe(2)
	})
})

// Buefy styles classes such as .carousel and .notices globally; reusing one broke the home cards.
describe('carousel class names', () => {
	test('are not styled by Buefy', () => {
		const read = (path) => readFileSync(new URL(path, import.meta.url), 'utf8')
		const buefy = read('../../node_modules/buefy/dist/buefy.css')
		const names = new Set()
		for (const path of ['../components/basicComponents/Carousel.vue', '../components/CoreService.vue']) {
			const [markup, style] = read(path).split('<style')
			// Class attributes in the template and selectors in the styles.
			for (const [, list] of markup.matchAll(/\sclass="([^"]*)"/g)) list.split(/\s+/).forEach((n) => names.add(n))
			for (const [, n] of style.matchAll(/\.([a-zA-Z][\w-]*)/g)) names.add(n)
		}
		const ours = [...names].filter((n) => /carousel|notices/.test(n))
		expect(ours.length).toBeGreaterThan(3)
		for (const name of ours) expect(buefy, name).not.toMatch(new RegExp(`\\.${name}(?![\\w-])`))
	})
})
