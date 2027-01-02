// @vitest-environment jsdom
// Restart and Shutdown ask first, in a dialog that names the action; the <script> block is evaluated with its imports stubbed.
import { readFileSync } from 'node:fs'
import { parse } from 'vue/compiler-sfc'
import { describe, expect, test, vi } from 'vitest'

function loadTopBar() {
	const source = readFileSync('src/components/TopBar.vue', 'utf8')
	const script = parse(source).descriptor.script.content
	const names = [...script.matchAll(/^import\s+(?:(\w+)\s*,?\s*)?(?:\{([^}]*)\})?\s*from\s.*$/gm)]
		.flatMap((m) => [m[1], ...(m[2]?.split(',') ?? [])]).filter(Boolean).map((n) => n.trim())
	const body = script.replace(/^import\s.*$/gm, '').replace('export default', 'return')
	return new Function(...names, body)(...names.map(() => ({})))
}

function ask(action) {
	const { methods } = loadTopBar()
	const vm = {
		$t: (key) => key,
		$messageBus: vi.fn(),
		$refs: { settingsDrop: { toggle: vi.fn() } },
		$buefy: { dialog: { confirm: vi.fn() } },
		$api: { sys: { power: vi.fn(() => new Promise(() => {})) } },
	}
	for (const [name, fn] of Object.entries(methods)) vm[name] = fn.bind(vm)
	vm.confirmPower(action)
	return { vm, dialog: vm.$buefy.dialog.confirm.mock.calls[0][0] }
}

describe.each([
	['Restart', 'Restart the server?', 'restart', 'dashboardsetting_reboot', 'Restarting now'],
	['Shutdown', 'Shut down the server?', 'off', 'dashboardsetting_shutdown', 'Now shutting down'],
])('%s', (action, title, path, event, progress) => {
	test('opens a dialog that names the action, with Cancel focused, and does nothing yet', () => {
		const { vm, dialog } = ask(action)
		expect(dialog).toMatchObject({ title, confirmText: action, cancelText: 'Cancel', focusOn: 'cancel', type: 'is-danger' })
		expect(vm.$refs.settingsDrop.toggle).toHaveBeenCalled()
		expect(vm.$api.sys.power).not.toHaveBeenCalled()
		expect(vm.$messageBus).not.toHaveBeenCalled()
	})

	test('runs it once confirmed', () => {
		const { vm, dialog } = ask(action)
		dialog.onConfirm()
		expect(vm.$api.sys.power).toHaveBeenCalledWith(path)
		expect(vm.$messageBus).toHaveBeenCalledWith(event)
		expect([vm.showPower, vm.showPowerTitle]).toEqual([true, progress])
	})
})
