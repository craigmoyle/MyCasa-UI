// @vitest-environment jsdom
import { describe, expect, test } from 'vitest'
import { createApp } from 'vue'
import { createI18n } from 'vue-i18n'
import { i18nOptions, tolerateNonStrings } from './i18n.js'

describe('translations', () => {
	// $t as a component sees it
	let t
	const app = createApp({
		created() {
			t = this.$t
		},
		render: () => null,
	})
	app.use(createI18n(i18nOptions))
	tolerateNonStrings(app)
	app.mount(document.createElement('div'))

	test('looks up whole sentences, dots and all, and fills placeholders', () => {
		const dotted = Object.keys(i18nOptions.messages.en_us).find((key) => key.includes('.') && !/[{|]/.test(i18nOptions.messages.en_us[key]))
		expect(t(dotted)).toBe(i18nOptions.messages.en_us[dotted])
		expect(t('Installing {title}', { title: 'Plex' })).toContain('Plex')
		expect(t('A key with no translation.')).toBe('A key with no translation.')
		expect(t('{count} update available | {count} updates available', 1)).toBe('1 update available')
		expect(t('{count} update available | {count} updates available', 2)).toBe('2 updates available')
	})
	test('tolerates what the templates pass', () => {
		expect([t([]), t(undefined), t(''), t(null)]).toEqual(['', '', '', ''])
		expect(t(['This field is required'])).toBe(i18nOptions.messages.en_us['This field is required'])
	})
	test('every message compiles', () => {
		const broken = Object.keys(i18nOptions.messages.en_us).filter((key) => {
			try {
				return typeof t(key, {}) !== 'string'
			} catch {
				return true
			}
		})
		expect(broken).toEqual([])
	})
})
