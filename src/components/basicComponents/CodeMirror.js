// CodeMirror 5 as a v-model component (vue-codemirror's successor is a rewrite on CodeMirror 6).
import CodeMirror from 'codemirror'
import { h, markRaw } from 'vue'

export default {
	name: 'Codemirror',
	props: { modelValue: { type: String, default: '' }, options: { type: Object, default: () => ({}) } },
	emits: ['update:modelValue', 'input', 'ready'],
	mounted() {
		this.codemirror = markRaw(CodeMirror(this.$el, { ...this.options, value: this.modelValue || '' }))
		this.codemirror.on('change', (cm) => {
			const value = cm.getValue()
			if (value === this.modelValue) return
			this.$emit('update:modelValue', value)
			this.$emit('input', value)
		})
		this.$emit('ready', this.codemirror)
	},
	watch: {
		modelValue(value) {
			if (value !== this.codemirror.getValue()) this.codemirror.setValue(value || '')
		},
	},
	render: () => h('div', { class: 'vue-codemirror' }),
}
