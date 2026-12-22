import {describe, expect, it} from 'vitest'
import {filterHidden, loadShowHidden, saveShowHidden, SHOW_HIDDEN_KEY} from './hiddenFiles.js'

const mem = (init = {}) => {
	const m = {...init}
	return {getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v) }, m}
}
const list = [{name: '.env'}, {name: '.config', is_dir: true}, {name: 'a.txt'}, {name: 'x.'}, {name: '..bak'}, {name: 'Photos', is_dir: true}]

describe('filterHidden', () => {
	it('hides every name that starts with a dot when the toggle is off (current behaviour)', () => {
		expect(filterHidden(list, false).map((i) => i.name)).toEqual(['a.txt', 'x.', 'Photos'])
	})
	it('keeps everything, in order, when on', () => {
		expect(filterHidden(list, true)).toEqual(list)
	})
	it('does not mutate its input', () => {
		const copy = [...list]
		filterHidden(list, false)
		expect(list).toEqual(copy)
	})
})

describe('persisted toggle', () => {
	it('defaults to off', () => {
		expect(loadShowHidden(mem())).toBe(false)
	})
	it('round-trips', () => {
		const s = mem()
		saveShowHidden(s, true)
		expect(s.m[SHOW_HIDDEN_KEY]).toBe('true')
		expect(loadShowHidden(s)).toBe(true)
		saveShowHidden(s, false)
		expect(loadShowHidden(s)).toBe(false)
	})
	it('treats anything but "true" as off', () => {
		for (const v of ['1', 'yes', 'TRUE', '', 'null']) expect(loadShowHidden(mem({[SHOW_HIDDEN_KEY]: v}))).toBe(false)
	})
	it('survives unavailable storage', () => {
		const broken = {getItem() { throw new Error('denied') }, setItem() { throw new Error('quota') }}
		expect(loadShowHidden(broken)).toBe(false)
		expect(() => saveShowHidden(broken, true)).not.toThrow()
	})
})
