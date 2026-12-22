import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import {formatElapsed, monitorUpdate, nextState, pollUpdate, SETTLE_MS, TIMEOUT_MS, updateSession} from './updateMonitor.js'

const start = {phase: 'running', startedAt: 0}
const run = (...steps) => steps.reduce((s, [seen, now]) => nextState(s, seen, now), start)

describe('nextState', () => {
	it('keeps running while the log is readable', () => {
		expect(run([{log: 'Downloading'}, 1000]).phase).toBe('running')
	})
	it('takes the markers from the log as before', () => {
		expect(run([{log: 'x\nCasaOS upgrade successfully'}, 1000]).phase).toBe('success')
		expect(run([{log: 'x\nCasaOS upgrade failed'}, 1000]).phase).toBe('failed')
		expect(run([{log: 'CasaOS upgrade successfully'}, TIMEOUT_MS + 1]).phase).toBe('success')
	})
	it('is restarting while the server is unreachable, and running again if the log comes back', () => {
		expect(run([{unreachable: true}, 1000]).phase).toBe('restarting')
		expect(run([{unreachable: true}, 1000], [{log: 'x'}, 2000]).phase).toBe('running')
	})
	it('is restarted only after the sessions have been invalid for the settle time', () => {
		expect(run([{sessionsGone: true}, 1000]).phase).toBe('restarting')
		expect(run([{sessionsGone: true}, 1000], [{sessionsGone: true}, 1000 + SETTLE_MS - 1]).phase).toBe('restarting')
		expect(run([{sessionsGone: true}, 1000], [{sessionsGone: true}, 1000 + SETTLE_MS]).phase).toBe('restarted')
	})
	it('starts the settle time again if the services go away again', () => {
		const s = run([{sessionsGone: true}, 1000], [{unreachable: true}, 2000], [{sessionsGone: true}, 1000 + SETTLE_MS])
		expect(s.phase).toBe('restarting')
	})
	it('gives up after the ceiling', () => {
		expect(run([{unreachable: true}, TIMEOUT_MS - 1]).phase).toBe('restarting')
		expect(run([{unreachable: true}, TIMEOUT_MS]).phase).toBe('timeout')
		expect(run([{log: 'x'}, TIMEOUT_MS]).phase).toBe('timeout')
	})
})

const storage = (init) => {
	const m = {...init}
	return {m, getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v) }, removeItem: (k) => { delete m[k] }}
}
const res = (status, body) => ({status, ok: status >= 200 && status < 300, json: async () => body})

describe('pollUpdate', () => {
	it('returns the log, sending the current access token', async () => {
		const fetchFn = vi.fn(async () => res(200, {success: 200, data: 'line'}))
		expect(await pollUpdate(fetchFn, storage({access_token: 'a1'}))).toEqual({log: 'line'})
		expect(fetchFn.mock.calls[0][0]).toContain('/v1/file/content?path=%2Fvar%2Flog%2Fcasaos%2Fupgrade.log')
		expect(fetchFn.mock.calls[0][1].headers.Authorization).toBe('a1')
	})
	it.each([502, 503, 404])('treats %i as unreachable', async (status) => {
		expect(await pollUpdate(async () => res(status), storage())).toEqual({unreachable: true})
	})
	it('treats a network error as unreachable', async () => {
		expect(await pollUpdate(async () => { throw new TypeError('Failed to fetch') }, storage())).toEqual({unreachable: true})
	})
	const then401 = (refresh) => async (url) => (url.startsWith('/v1/users/refresh') ? refresh : res(401))
	it('reports the sessions as gone when the refresh token is rejected too (new signing key)', async () => {
		expect(await pollUpdate(then401(res(401)), storage({refresh_token: 'r'}))).toEqual({sessionsGone: true})
	})
	it('stores new tokens when the access token merely expired', async () => {
		const s = storage({access_token: 'old', refresh_token: 'r'})
		const ok = res(200, {success: 200, data: {access_token: 'a2', refresh_token: 'r2', expires_at: 9}})
		expect(await pollUpdate(then401(ok), s)).toEqual({})
		expect(s.m).toEqual({access_token: 'a2', refresh_token: 'r2', expires_at: '9'})
	})
	it('keeps waiting when the refresh endpoint is not up yet', async () => {
		expect(await pollUpdate(then401(res(502)), storage())).toEqual({unreachable: true})
	})
})

describe('monitorUpdate', () => {
	beforeEach(() => vi.useFakeTimers())
	afterEach(() => { vi.useRealTimers(); updateSession.active = false })

	const monitor = (answers) => {
		const fetchFn = vi.fn(async () => answers.length > 1 ? answers.shift() : answers[0])
		const phases = []
		const stop = monitorUpdate({fetchFn, storage: storage(), onState: (s) => phases.push(s.phase)})
		return {fetchFn, phases, stop}
	}

	it('polls once a second until the failure marker, then releases the session', async () => {
		const {fetchFn, phases} = monitor([res(200, {data: 'a'}), res(200, {data: 'CasaOS upgrade failed'})])
		expect(updateSession.active).toBe(true)
		await vi.advanceTimersByTimeAsync(10000)
		expect(phases).toEqual(['running', 'failed'])
		expect(fetchFn).toHaveBeenCalledTimes(2)
		expect(updateSession.active).toBe(false)
	})
	it('keeps the session owned after success, until the page reloads', async () => {
		const {phases} = monitor([res(200, {data: 'CasaOS upgrade successfully'})])
		await vi.advanceTimersByTimeAsync(5000)
		expect(phases).toEqual(['success'])
		expect(updateSession.active).toBe(true)
	})
	it('clears its timer and releases the session on stop', async () => {
		const {fetchFn, stop} = monitor([res(502)])
		await vi.advanceTimersByTimeAsync(2500)
		stop()
		const calls = fetchFn.mock.calls.length
		await vi.advanceTimersByTimeAsync(10000)
		expect(fetchFn).toHaveBeenCalledTimes(calls)
		expect(vi.getTimerCount()).toBe(0)
		expect(updateSession.active).toBe(false)
	})
})

it('formats elapsed time', () => {
	expect(formatElapsed(0)).toBe('0:00')
	expect(formatElapsed(125900)).toBe('2:05')
})
