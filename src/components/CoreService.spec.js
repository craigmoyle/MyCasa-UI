// The real socket handlers of CoreService.vue, run against the events a "Check then update" sends.
// vitest has no Vue 2 plugin, so the <script> block is evaluated with its imports stubbed.
import {readFileSync} from 'node:fs'
import {parseComponent} from 'vue-template-compiler'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import * as progressCards from '../store/progressCards.js'

function loadCoreService() {
	const source = readFileSync(new URL('./CoreService.vue', import.meta.url), 'utf8')
	const script = parseComponent(source).script.content
	const names = [...script.matchAll(/^import\s+(?:\{([^}]*)\}|(\w+))\s+from\s.*$/gm)]
		.flatMap((m) => (m[1] ?? m[2]).split(',').map((n) => n.trim()))
	const stubs = {
		...Object.fromEntries(names.map((n) => [n, {}])),
		events: {RELOAD_APP_LIST: 'reload'},
		createProgressCards: progressCards.createProgressCards,
		ice_i18n: (t) => t.en_us,
	}
	const body = script.replace(/^import\s.*$/gm, '').replace('export default', 'return')
	return new Function(...Object.keys(stubs), body)(...Object.values(stubs))
}

function mount() {
	const component = loadCoreService()
	const vm = {
		noticesData: {},
		$set: (o, k, v) => (o[k] = v),
		$delete: (o, k) => delete o[k],
		$t: (s, p) => s.replace('{title}', p?.title),
		$EventBus: {$emit: () => {}},
		$buefy: {toast: {open: () => {}}},
		addIdToSessionStorage: () => {},
	}
	for (const [name, fn] of Object.entries(component.methods)) vm[name] = fn.bind(vm)
	vm.progressCards = progressCards.createProgressCards(vm.removeNotice)
	const send = (event, app, extra = {}) => component.sockets[event].call(vm, {
		Properties: {'app:name': app, 'app:title': JSON.stringify({en_us: app}), ...extra},
	})
	return {send, cards: () => Object.keys(vm.noticesData)}
}

describe('CoreService update cards', () => {
	beforeEach(() => vi.useFakeTimers())
	afterEach(() => vi.useRealTimers())

	it('closes each card of two simultaneous updates on its own update-end', () => {
		const {send, cards} = mount()
		for (const app of ['radarr', 'sabnzbd']) {
			send('app:update-begin', app)
			send('app:install-progress', app, {'app:progress': '0'})
		}
		expect(cards()).toEqual(['radarr', 'sabnzbd'])
		send('app:update-end', 'radarr')
		expect(cards()).toEqual(['sabnzbd'])
		send('app:update-end', 'sabnzbd')
		expect(cards()).toEqual([])
	})

	it('closes the card of a failed update, and late progress does not bring it back', () => {
		const {send, cards} = mount()
		send('app:update-begin', 'radarr')
		send('app:install-progress', 'radarr', {'app:progress': '77'})
		send('app:update-error', 'radarr', {message: 'boom'})
		send('app:update-end', 'radarr')
		send('app:install-progress', 'radarr', {'app:progress': '99'})
		expect(cards()).toEqual([])
	})

	it('keeps the error card of a failed install after install-end', () => {
		const {send, cards} = mount()
		send('app:install-begin', 'radarr')
		send('app:install-error', 'radarr', {message: 'boom'})
		send('app:install-end', 'radarr')
		expect(cards()).toEqual(['radarrerror'])
	})
})
