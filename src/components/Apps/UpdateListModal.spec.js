// @vitest-environment jsdom
// The list behind "8 updates available", mounted with the real image-update store.
import { createApp, h, nextTick } from 'vue'
import { createStore } from 'vuex'
import { afterEach, describe, expect, test, vi } from 'vitest'
import UpdateListModal from './UpdateListModal.vue'
import { createImageUpdatesModule } from '@/store/imageUpdates'
import keyClick from '@/directives/keyClick'

const D = (c) => `sha256:${c.repeat(64)}`
const summary = {
	apps: [
		{ app_id: 'sonarr', update_available: true, services: [{ service: 's', image: 'ls/sonarr:4', status: 'update_available', current: { tag: '4', digest: D('a') }, latest: { tag: '4', digest: D('b') } }] },
		{ app_id: 'pinned', update_available: true, services: [{ service: 'p', image: 'x/y:1.2.3', status: 'newer_tag_available', current: { tag: '1.2.3' }, latest: { tag: '1.3.0' } }] },
		{ app_id: 'ok', update_available: false, services: [] },
	],
}

let app
afterEach(() => app.unmount())

async function mount(updateComposeApp = vi.fn().mockResolvedValue({ status: 200, data: { message: 'started' } })) {
	const store = createStore({ modules: { imageUpdates: createImageUpdatesModule(() => ({})) } })
	store.commit('imageUpdates/SET_SUMMARY', summary)
	const toast = vi.fn()
	const messageBus = vi.fn()
	app = createApp(UpdateListModal, { apps: [{ name: 'sonarr', title: { en_us: 'Sonarr' } }] })
	app.use(store)
	app.directive('key-click', keyClick)
	app.component('b-icon', { render: () => h('span') })
	app.component('b-button', { props: ['label', 'disabled', 'loading'], setup: (p, { attrs }) => () => h('button', { ...attrs, disabled: p.disabled }, p.label) })
	Object.assign(app.config.globalProperties, {
		$t: (key, values) => key.replace(/\{(\w+)\}/g, (all, name) => values?.[name] ?? all),
		$openAPI: { appManagement: { compose: { updateComposeApp } } },
		$buefy: { toast: { open: toast } },
		$messageBus: messageBus,
	})
	const el = document.createElement('div')
	const vm = app.mount(el)
	const rows = () => [...el.querySelectorAll('li')]
	const button = (i) => rows()[i].querySelector('button')
	const flush = async () => { await new Promise((r) => setTimeout(r)); await nextTick() }
	return { el, vm, rows, button, flush, store, toast, messageBus, updateComposeApp }
}

describe('update list', () => {
	test('one row per app with an update: title, current and latest, its own button', async () => {
		const { rows, button } = await mount()
		expect(rows()).toHaveLength(2)
		expect(rows()[0].textContent).toContain('Sonarr')
		expect(rows()[0].textContent).toContain('ls/sonarr:4: sha256:aaaaaaaaaaaa → sha256:bbbbbbbbbbbb')
		expect(rows()[1].textContent).toContain('pinned')
		expect(rows()[1].textContent).toContain('newer version tag 1.3.0 exists (running 1.2.3)')
		expect(rows()[1].textContent).toContain('Pinned version tags are not changed by the update button.')
		expect([button(0).textContent, button(1).textContent]).toEqual(['Update', 'Update'])
	})

	test('Update runs check-then-update for that app only, and waits for its end or error', async () => {
		const { vm, button, flush, updateComposeApp, toast, messageBus } = await mount()
		button(0).click()
		await flush()
		expect(updateComposeApp.mock.calls).toEqual([['sonarr']])
		expect(toast).toHaveBeenCalledWith({ message: 'started', type: 'is-success' })
		expect(messageBus).toHaveBeenCalledWith('apps_checkupdate', 'sonarr')
		expect([button(0).textContent, button(0).disabled]).toEqual(['Update started', true])
		expect(button(1).disabled).toBe(false)
		vm.$options.sockets['app:update-error'].call(vm, { Properties: { 'app:name': 'sonarr' } })
		await flush()
		expect([button(0).textContent, button(0).disabled]).toEqual(['Update', false])
	})

	test('a failed request says so and the button can be pressed again', async () => {
		const { button, flush, toast } = await mount(vi.fn().mockRejectedValue(new Error('x')))
		button(0).click()
		await flush()
		expect(toast).toHaveBeenCalledWith({ message: 'Unable to update at the moment!', type: 'is-danger' })
		expect(button(0).disabled).toBe(false)
	})

	test('a pinned tag gets no update events, so its button is not left waiting', async () => {
		const { button, flush } = await mount()
		button(1).click()
		await flush()
		expect(button(1).disabled).toBe(false)
	})

	test('says so when nothing is left', async () => {
		const { el, store, flush } = await mount()
		store.commit('imageUpdates/SET_SUMMARY', { apps: [] })
		await flush()
		expect(el.textContent).toContain('All apps are up to date.')
	})
})
