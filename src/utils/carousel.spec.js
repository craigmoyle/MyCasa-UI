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
