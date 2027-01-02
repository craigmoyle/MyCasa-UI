// @vitest-environment jsdom
// The uninstall confirmation of AppCard.vue; the <script> block is evaluated with its imports stubbed.
import { readFileSync } from 'node:fs'
import { parse } from 'vue/compiler-sfc'
import { describe, expect, test, vi } from 'vitest'

function loadAppCard() {
	const source = readFileSync('src/components/Apps/AppCard.vue', 'utf8')
	const script = parse(source).descriptor.script.content
	const names = [...script.matchAll(/^import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s.*$/gm)]
		.flatMap((m) => [m[1], ...(m[2]?.split(',') ?? [])]).filter(Boolean).map((n) => n.trim())
	const body = script.replace(/^import\s.*$/gm, '').replace('export default', 'return')
	return new Function(...names, body)(...names.map(() => ({})))
}

function card(app_type) {
	const { methods } = loadAppCard()
	const vm = {
		item: { name: 'sonarr', title: { en_us: 'Sonarr' } },
		isLinkApp: app_type === 'LinkApp',
		i18n: (title) => title.en_us,
		$t: (key, values) => key.replace(/\{(\w+)\}/g, (all, name) => values?.[name] ?? all),
		$messageBus: vi.fn(),
		$refs: { dro: { isActive: true } },
		$buefy: { dialog: { confirm: vi.fn() } },
		uninstallApp: vi.fn(),
	}
	methods.uninstallConfirm.call(vm)
	return { vm, dialog: vm.$buefy.dialog.confirm.mock.calls[0][0] }
}

describe('uninstall confirmation', () => {
	test.each([['v2app', 'Uninstall'], ['LinkApp', 'Delete']])('%s: names the app, focuses Cancel, red button', (type, verb) => {
		const { vm, dialog } = card(type)
		expect(dialog).toMatchObject({ title: `${verb} Sonarr?`, confirmText: verb, cancelText: 'Cancel', focusOn: 'cancel', type: 'is-danger' })
		expect(vm.uninstallApp).not.toHaveBeenCalled()
		expect(vm.$refs.dro.isActive).toBe(false)
	})

	test.each([false, true])('keeps settings unless the box is ticked (%s)', (ticked) => {
		const { vm, dialog } = card('v2app')
		expect(dialog.message).toContain('Settings are kept unless \'Delete userdata\' is ticked.')
		document.body.innerHTML = dialog.message
		document.getElementById('checkDelConfig').checked = ticked
		dialog.onConfirm()
		expect(vm.uninstallApp).toHaveBeenCalledWith(ticked)
	})

	test('a link app has no userdata box', () => {
		const { vm, dialog } = card('LinkApp')
		expect(dialog.message).not.toContain('checkDelConfig')
		dialog.onConfirm()
		expect(vm.uninstallApp).toHaveBeenCalledWith(true)
	})
})
