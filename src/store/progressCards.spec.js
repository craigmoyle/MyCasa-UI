import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {createProgressCards, STALE_MS} from './progressCards.js'

// the shape AppManagement sends: the app is `app:name`, on -begin, -end and -error alike
const ev = (name) => ({Properties: {'app:name': name}})

function setup() {
	const open = new Set()
	const cards = createProgressCards((name) => open.delete(name))
	const progress = (name) => cards.show(name) && open.add(name)
	return {open, cards, progress}
}

describe('dashboard progress cards', () => {
	beforeEach(() => vi.useFakeTimers())
	afterEach(() => vi.useRealTimers())

	it('closes the card of the app the end event names', () => {
		const {open, cards, progress} = setup()
		progress('radarr')
		progress('sabnzbd')
		cards.end(ev('radarr'))
		expect([...open]).toEqual(['sabnzbd'])
		cards.end(ev('sabnzbd'))
		expect(open.size).toBe(0)
	})

	it('ignores progress that arrives after the end, until the app starts again', () => {
		const {open, cards, progress} = setup()
		progress('radarr')
		cards.end(ev('radarr'))
		progress('radarr')
		expect(open.size).toBe(0)
		cards.begin(ev('radarr'))
		progress('radarr')
		expect([...open]).toEqual(['radarr'])
	})

	it('drops a card that has heard nothing for too long', () => {
		const {open, progress} = setup()
		progress('radarr')
		vi.advanceTimersByTime(STALE_MS - 1)
		progress('radarr') // still alive: the wait starts over
		vi.advanceTimersByTime(STALE_MS - 1)
		expect(open.size).toBe(1)
		vi.advanceTimersByTime(1)
		expect(open.size).toBe(0)
		progress('radarr') // not finished, only quiet: it may come back
		expect(open.size).toBe(1)
	})

	it('ignores events without an app name', () => {
		const {open, cards, progress} = setup()
		progress(undefined)
		cards.end({Properties: {}})
		cards.begin({})
		expect(open.size).toBe(0)
	})
})
