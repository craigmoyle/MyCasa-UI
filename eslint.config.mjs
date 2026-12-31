// Catches mistakes, not style: the Vue rules that flag code which would break at run time.
import vue from 'eslint-plugin-vue'
import globals from 'globals'

export default [
	{ ignores: ['build/**', 'public/**'] },
	...vue.configs['flat/essential'],
	{
		files: ['**/*.{js,mjs,vue}'],
		languageOptions: { ecmaVersion: 'latest', sourceType: 'module', globals: { ...globals.browser } },
		rules: {
			'vue/multi-word-component-names': 'off',
			// Forms edit fields inside the objects they are given; only reassigning the prop itself fails.
			'vue/no-mutating-props': ['error', { shallowOnly: true }],
		},
	},
]
