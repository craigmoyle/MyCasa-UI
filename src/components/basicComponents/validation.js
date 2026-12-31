// The two form-validation components the templates use, in place of vee-validate 3.
import { computed, h, inject, onBeforeUnmount, provide, ref, watch } from 'vue'
import { validate } from '@/utils/validation.js'

const OBSERVER = Symbol('validation-observer')

const wrap = (tag, slim, attrs, children) => (slim ? children : h(tag, attrs, children))

export const ValidationObserver = {
	name: 'ValidationObserver',
	inheritAttrs: false,
	props: { slim: Boolean },
	setup(props, { slots, expose, attrs }) {
		const fields = ref(new Set())
		const valueOf = (vid) => [...fields.value].find((field) => field.vid() === vid)?.value()
		provide(OBSERVER, {
			add: (field) => fields.value.add(field),
			remove: (field) => fields.value.delete(field),
			valueOf,
		})
		// Shows every field's error and resolves to whether all pass.
		const run = async () => {
			const results = [...fields.value].map((field) => field.validate())
			return results.every(Boolean)
		}
		const handleSubmit = async (submit) => {
			if (await run()) return submit()
		}
		const invalid = computed(() => [...fields.value].some((field) => field.message() !== ''))
		expose({ validate: run })
		return () => wrap('span', props.slim, attrs, slots.default?.({ handleSubmit, invalid: invalid.value }))
	},
}

export const ValidationProvider = {
	name: 'ValidationProvider',
	inheritAttrs: false,
	// `value` is the field's current value; templates pass the same thing they bind to the input.
	props: { value: { default: undefined }, rules: { type: String, default: '' }, vid: { type: String, default: '' }, name: { type: String, default: '' }, slim: Boolean },
	setup(props, { slots, attrs }) {
		const observer = inject(OBSERVER, null)
		const touched = ref(false)
		const message = computed(() => validate(props.value, props.rules, observer?.valueOf))
		// Errors appear once the value has changed, or when the form is submitted.
		watch(() => props.value, () => (touched.value = true))
		const field = {
			vid: () => props.vid,
			value: () => props.value,
			message: () => message.value,
			validate: () => {
				touched.value = true
				return message.value === ''
			},
		}
		observer?.add(field)
		onBeforeUnmount(() => observer?.remove(field))
		return () => wrap('span', props.slim, attrs, slots.default?.({
			errors: touched.value && message.value ? [message.value] : [],
			valid: message.value === '' && props.value !== undefined && props.value !== '',
		}))
	},
}
