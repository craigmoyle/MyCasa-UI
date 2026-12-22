import {describe, expect, it} from 'vitest'
import {createUpdateTracker} from './updateEvents.js'

const ev = (props) => ({Properties: props})
const mk = () => createUpdateTracker({sleep: () => Promise.resolve()})

describe('update tracker', () => {
	it('reports a failure with title and backend message', () => {
		const t = mk()
		expect(t.fail(ev({'app:name': 'web', 'app:title': '{"en_us":"Web"}', message: 'pull failed'}))).toEqual({name: 'web', title: 'Web', message: 'pull failed'})
	})
	it('ignores events without an app name', () => {
		expect(mk().fail(ev({message: 'x'}))).toBeNull()
	})
	it('dedupes an identical repeated error', () => {
		const t = mk()
		const e = ev({'app:name': 'web', message: 'boom'})
		expect(t.fail(e)).not.toBeNull()
		expect(t.fail(e)).toBeNull()
	})
	it('succeeds only when no error arrived (error before end)', async () => {
		const t = mk()
		t.begin(ev({'app:name': 'web'}))
		t.fail(ev({'app:name': 'web', message: 'boom'}))
		expect(await t.succeeded('web')).toBe(false)
		expect(await t.succeeded('web')).toBe(true) // record consumed
	})
	it('error arriving during the grace period after end still blocks success', async () => {
		let release
		const t = createUpdateTracker({sleep: () => new Promise((r) => (release = r))})
		const p = t.succeeded('web')
		t.fail(ev({'app:name': 'web', message: 'late'}))
		release()
		expect(await p).toBe(false)
	})
	it('begin clears a previous failure', async () => {
		const t = mk()
		t.fail(ev({'app:name': 'web', message: 'boom'}))
		t.begin(ev({'app:name': 'web'}))
		expect(await t.succeeded('web')).toBe(true)
		expect(t.fail(ev({'app:name': 'web', message: 'boom'}))).not.toBeNull()
	})
	it('tracks apps independently', async () => {
		const t = mk()
		t.fail(ev({'app:name': 'a', message: 'x'}))
		expect(await t.succeeded('b')).toBe(true)
	})
})
