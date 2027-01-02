import {beforeEach, describe, expect, it, vi} from 'vitest'

const replace = vi.fn()
vi.mock('@/router', () => ({default: {replace: (...a) => replace(...a)}}))
vi.mock('@/store', () => ({default: {commit: () => {}}}))
vi.mock('@/service/messageBusSocket.js', () => ({default: {connect: () => {}}}))

// server: the signing key is `key`; access and refresh tokens are only good for the current key
let key, calls, instance, updateSession
const adapter = async (config) => {
	calls.push(config.url)
	const ok = (data) => ({data, status: 200, statusText: 'OK', headers: {}, config})
	const fail = () => Promise.reject(Object.assign(new Error('401'), {config, response: {status: 401}}))
	if (config.url === '/v1/users/refresh') {
		if (JSON.parse(config.data).refresh_token !== 'r-' + key) return fail()
		return ok({success: 200, data: {access_token: 'a-' + key, refresh_token: 'r-' + key, expires_at: 1}})
	}
	return config.headers.Authorization === 'a-' + key ? ok({url: config.url}) : fail()
}
const settled = (p) => Promise.race([
	p.then(() => 'resolved', () => 'rejected'),
	new Promise((r) => setTimeout(() => r('pending'), 100)),
])
const login = () => { localStorage.setItem('access_token', 'a-' + key); localStorage.setItem('refresh_token', 'r-' + key) }
const refreshes = () => calls.filter((u) => u === '/v1/users/refresh').length

beforeEach(async () => {
	vi.resetModules()
	replace.mockClear()
	const m = {}
	vi.stubGlobal('localStorage', {getItem: (k) => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v) }})
	vi.stubGlobal('navigator', {language: 'en-US'})
	;({instance} = await import('./service.js'))
	;({updateSession} = await import('@/utils/updateMonitor.js'))
	instance.defaults.adapter = adapter
	key = 1
	calls = []
	login()
})

describe('401 handling', () => {
	it('refreshes an expired access token and retries', async () => {
		localStorage.setItem('access_token', 'expired')
		expect(await settled(instance.get('/v1/a'))).toBe('resolved')
		expect(refreshes()).toBe(1)
	})
	it('retries a YAML install with its body and headers intact', async () => {
		localStorage.setItem('access_token', 'expired')
		const sent = []
		instance.defaults.adapter = (config) => {
			if (config.url === '/yaml') sent.push([config.data, config.headers['Content-Type'], config.headers.Language])
			return adapter(config)
		}
		expect(await settled(instance.post('/yaml', 'services: {}', {headers: {'Content-Type': 'application/yaml'}}))).toBe('resolved')
		expect(sent).toEqual([['services: {}', 'application/yaml', 'en_us'], ['services: {}', 'application/yaml', 'en_us']])
	})
	it('rejects the waiting requests and logs out when the refresh is refused', async () => {
		key = 2
		const all = [instance.get('/v1/a'), instance.get('/v1/b')].map(settled)
		expect(await Promise.all(all)).toEqual(['rejected', 'rejected'])
		expect(replace).toHaveBeenCalledWith({path: '/logout'})
	})
	it('still refreshes after an earlier refresh was refused (log in again, token expires)', async () => {
		key = 2
		await settled(instance.get('/v1/a'))
		login()
		localStorage.setItem('access_token', 'expired')
		expect(await settled(instance.get('/v1/b'))).toBe('resolved')
	})
	it('neither refreshes nor logs out while the update monitor owns the session', async () => {
		updateSession.active = true
		key = 2
		expect(await settled(instance.get('/v1/a'))).toBe('rejected')
		expect(refreshes()).toBe(0)
		expect(replace).not.toHaveBeenCalled()
	})
})
