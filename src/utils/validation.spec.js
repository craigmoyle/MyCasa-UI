// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'
import { createApp, h, nextTick, reactive, ref } from 'vue'
import { ValidationObserver, ValidationProvider } from '../components/basicComponents/validation.js'
import { validate } from './validation.js'

describe('form rules', () => {
	test.each([
		['', 'required', 'This field is required'],
		['a', 'required', ''],
		['1234', 'required|min:5', 'This field must have more than 5 characters'],
		['12345', 'required|min:5', ''],
		['', 'min:5', ''],
		['my_app-1', 'ContainerName', ''],
		['bad name', 'ContainerName', 'Name must be'],
		['8080', 'yaml_port', ''],
		['192.168.1.2:8000-8010', 'yaml_port', ''],
		['abc', 'yaml_port', 'valid docker-compose port'],
		['80', 'yaml_port|not_in_ports:true', 'used by other services'],
		['80', 'yaml_port|not_in_ports:false', ''],
	])('%j with %s', (value, rules, expected) => {
		const message = validate(value, rules)
		if (expected) expect(message).toContain(expected)
		else expect(message).toBe('')
	})
})

describe('form components', () => {
	test('show errors on submit or change, compare fields, and only submit when valid', async () => {
		const form = reactive({ password: '', again: '' })
		const seen = {}
		let submits = 0
		let handle
		const observer = ref(null)
		const field = (key, rules, vid) => h(ValidationProvider, { value: form[key], rules, vid }, { default: (slot) => ((seen[key] = slot), null) })
		const app = createApp({
			render: () => h(ValidationObserver, { ref: observer }, {
				default: ({ handleSubmit }) => {
					handle = () => handleSubmit(() => submits++)
					return [field('password', 'required|min:5', 'password'), field('again', 'required|confirmed:password')]
				},
			}),
		})
		app.mount(document.createElement('div'))
		expect(seen.password).toEqual({ errors: [], valid: false })

		await handle()
		await nextTick()
		expect(submits).toBe(0)
		expect(seen.password.errors).toEqual(['This field is required'])
		expect(await observer.value.validate()).toBe(false)

		form.password = 'secret1'
		form.again = 'secret2'
		await nextTick()
		expect(seen.password).toEqual({ errors: [], valid: true })
		expect(seen.again.errors).toEqual(['This field confirmation does not match'])

		form.again = 'secret1'
		await nextTick()
		await handle()
		expect(submits).toBe(1)
		app.unmount()
	})
})
