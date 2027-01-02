// The real socket handlers of CoreService.vue, run against the events a "Check then update" sends.
// the component is not mounted here, so the <script> block is evaluated with its imports stubbed.
import {readFileSync} from 'node:fs'
import {parse} from 'vue/compiler-sfc'
import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest'
import * as progressCards from '../store/progressCards.js'
import {renderSize} from '../mixins/file_utils.js'

function loadCoreService() {
	const source = readFileSync(new URL('./CoreService.vue', import.meta.url), 'utf8')
	const script = parse(source).descriptor.script.content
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

describe('CoreService new-drive cards', () => {
	const GB = 1024 ** 3
	// what LocalStorage sends: avail and mount_point cover the drive's partitions, so both are empty for a blank drive
	const added = (name, props) => ({name, uuid: 'm1', properties: {serial: 'S1', size: String(8 * GB), path: '/dev/sdb', ...props}})
	const drive = (event) => {
		const component = loadCoreService()
		const vm = {noticesData: {}, renderSize, $api: {users: {delLetter: () => {}}}}
		for (const [name, fn] of Object.entries(component.methods)) vm[name] = fn.bind(vm)
		vm.patchTransform(event)
		return Object.values(vm.noticesData)[0].content.S1
	}
	const value = (event) => drive(event).value
	const cases = [
		['a blank drive shows its size only', added('local-storage:disk:added', {'children:num': '0', avail: '0', mount_point: '', tran: 'sata'}), renderSize(8 * GB)],
		['an unmounted drive is not reported as full', added('local-storage:disk:added', {'children:num': '2', avail: '0', mount_point: ',', tran: 'usb'}), renderSize(8 * GB)],
		['a mounted drive shows used of total', added('local-storage:disk:added', {'children:num': '1', avail: String(6 * GB), mount_point: '/mnt/a', tran: 'usb'}), `${renderSize(2 * GB)} / ${renderSize(8 * GB)}`],
		['a full mounted drive still shows used of total', added('local-storage:disk:added', {'children:num': '1', avail: '0', mount_point: '/mnt/a', tran: 'sata'}), `${renderSize(8 * GB)} / ${renderSize(8 * GB)}`],
	]
	it.each(cases)('%s', (_, event, expected) => expect(value(event)).toBe(expected))

	it('names the drive by its model, else its device, never by repeating the card title; and keeps its size', () => {
		const props = {'children:num': '1', avail: String(6 * GB), mount_point: '/mnt/a', tran: 'sata'}
		expect(drive(added('local-storage:disk:added', {...props, model: 'WD Red'})).title).toBe('WD Red')
		expect(drive(added('local-storage:disk:added', props))).toMatchObject({title: 'sdb', size: renderSize(8 * GB)})
	})
})
