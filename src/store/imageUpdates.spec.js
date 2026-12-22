import Vue from 'vue'
import Vuex from 'vuex'
import {describe, expect, it, vi} from 'vitest'
import {createImageUpdatesModule, parseUpdateEvent, refLabel, shortDigest, updateLines} from './imageUpdates.js'

Vue.use(Vuex)

const D1 = 'sha256:' + 'a'.repeat(64)
const D2 = 'sha256:' + 'b'.repeat(64)
const summary = (extra = {}) => ({
	enabled: true,
	checking: false,
	update_count: 2,
	apps: [
		{
			app_id: 'syncthing',
			update_available: true,
			services: [
				{service: 's', image: 'linuxserver/syncthing:1.29.7', status: 'update_available', current: {tag: '1.29.7', digest: D1}, latest: {tag: '1.29.7', digest: D2}},
			],
		},
		{
			app_id: 'pinned',
			update_available: true,
			services: [{service: 'p', image: 'x/y:1.2.3', status: 'newer_tag_available', current: {tag: '1.2.3'}, latest: {tag: '1.3.0'}}],
		},
		{app_id: 'ok', update_available: false, services: [{service: 'o', image: 'a/b', status: 'up_to_date'}]},
	],
	...extra,
})

function setup(api) {
	const mod = createImageUpdatesModule(() => api, {sleep: () => Promise.resolve()})
	return new Vuex.Store({modules: {imageUpdates: mod}})
}
const httpError = (status) => Object.assign(new Error('x'), {response: {status}})

describe('helpers', () => {
	it('shortens digests only', () => {
		expect(shortDigest(D1)).toBe('sha256:aaaaaaaaaaaa')
		expect(shortDigest('1.2.3')).toBe('1.2.3')
		expect(shortDigest(undefined)).toBe('')
	})
	it('picks digest for digest kind and tag for tag kind', () => {
		expect(refLabel({tag: '1', digest: D1}, 'digest')).toBe('sha256:aaaaaaaaaaaa')
		expect(refLabel({tag: '1', digest: D1}, 'tag')).toBe('1')
		expect(refLabel({tag: '1'}, 'digest')).toBe('1')
	})
	it('lists only services with updates', () => {
		const apps = summary().apps
		expect(updateLines(apps[0])).toEqual([
			{service: 's', image: 'linuxserver/syncthing:1.29.7', kind: 'digest', current: 'sha256:aaaaaaaaaaaa', latest: 'sha256:bbbbbbbbbbbb'},
		])
		expect(updateLines(apps[1])[0]).toMatchObject({kind: 'tag', current: '1.2.3', latest: '1.3.0'})
		expect(updateLines(apps[2])).toEqual([])
		expect(updateLines(undefined)).toEqual([])
	})
	it('parses bus events', () => {
		const ev = parseUpdateEvent({Properties: {'app:name': 'n', 'app:title': '{"en_us":"Nice"}', 'image:name': 'i', 'image:latest': 'l'}})
		expect(ev).toEqual({name: 'n', title: 'Nice', key: 'n|i|l'})
		expect(parseUpdateEvent({Properties: {'app:name': 'n'}}).title).toBe('n')
		expect(parseUpdateEvent({Properties: {}})).toBeNull()
		expect(parseUpdateEvent(undefined)).toBeNull()
	})
})

describe('imageUpdates module', () => {
	it('fetch stores the summary; getters derive count and per-app info', async () => {
		const store = setup({getUpdates: vi.fn().mockResolvedValue({data: {data: summary()}})})
		await store.dispatch('imageUpdates/fetch')
		expect(store.getters['imageUpdates/count']).toBe(2)
		expect(store.getters['imageUpdates/forApp']('syncthing')).toBeTruthy()
		expect(store.getters['imageUpdates/forApp']('ok')).toBeUndefined()
		expect(store.getters['imageUpdates/visible']).toBe(true)
	})

	it('404/501 turns the feature off silently and stops fetching', async () => {
		for (const status of [404, 501]) {
			const api = {getUpdates: vi.fn().mockRejectedValue(httpError(status))}
			const store = setup(api)
			await store.dispatch('imageUpdates/fetch')
			expect(store.getters['imageUpdates/visible']).toBe(false)
			await store.dispatch('imageUpdates/fetch')
			expect(api.getUpdates).toHaveBeenCalledTimes(1)
		}
	})

	it('other errors keep the previous summary and the feature on', async () => {
		const api = {getUpdates: vi.fn().mockResolvedValueOnce({data: {data: summary()}}).mockRejectedValue(httpError(500))}
		const store = setup(api)
		await store.dispatch('imageUpdates/fetch')
		await store.dispatch('imageUpdates/fetch')
		expect(store.getters['imageUpdates/count']).toBe(2)
		expect(store.getters['imageUpdates/visible']).toBe(true)
	})

	it('hidden when the backend has checks disabled', async () => {
		const store = setup({getUpdates: vi.fn().mockResolvedValue({data: {data: summary({enabled: false})}})})
		await store.dispatch('imageUpdates/fetch')
		expect(store.getters['imageUpdates/visible']).toBe(false)
	})

	it('check posts, polls until the run is done, and is not re-entrant', async () => {
		const getUpdates = vi.fn()
			.mockResolvedValueOnce({data: {data: summary({checking: true})}})
			.mockResolvedValueOnce({data: {data: summary({checking: false, update_count: 1})}})
		const api = {check: vi.fn().mockResolvedValue({}), getUpdates}
		const store = setup(api)
		const p = store.dispatch('imageUpdates/check', 'syncthing')
		expect(store.getters['imageUpdates/busy']).toBe(true)
		expect(await store.dispatch('imageUpdates/check')).toBe(false) // already running
		expect(await p).toBe(true)
		expect(api.check).toHaveBeenCalledTimes(1)
		expect(api.check).toHaveBeenCalledWith('syncthing')
		expect(getUpdates).toHaveBeenCalledTimes(2)
		expect(store.getters['imageUpdates/busy']).toBe(false)
	})

	it('check failure resolves false and clears busy', async () => {
		const store = setup({check: vi.fn().mockRejectedValue(httpError(500)), getUpdates: vi.fn()})
		expect(await store.dispatch('imageUpdates/check')).toBe(false)
		expect(store.getters['imageUpdates/busy']).toBe(false)
	})

	it('event refreshes and only returns a toast once per (app, image, latest)', async () => {
		const api = {getUpdates: vi.fn().mockResolvedValue({data: {data: summary()}})}
		const store = setup(api)
		const ev = (latest) => ({Properties: {'app:name': 'a', 'app:title': 'A', 'image:name': 'i', 'image:latest': latest}})
		expect(await store.dispatch('imageUpdates/onUpdateAvailable', ev('x'))).toEqual({name: 'a', title: 'A'})
		expect(await store.dispatch('imageUpdates/onUpdateAvailable', ev('x'))).toBeNull()
		expect(await store.dispatch('imageUpdates/onUpdateAvailable', ev('y'))).not.toBeNull()
		expect(api.getUpdates).toHaveBeenCalledTimes(3)
	})
})
