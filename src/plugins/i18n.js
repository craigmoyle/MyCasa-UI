import { createI18n } from 'vue-i18n'
import messages from '@/assets/lang'

export const i18nOptions = {
	// legacy mode keeps this.$t and this.$i18n.locale as the components use them
	legacy: true,
	locale: 'en_us',
	fallbackLocale: 'en_us',
	missingWarn: false,
	fallbackWarn: false,
	warnHtmlMessage: false,
	// The keys are whole English sentences, dots included: look them up as they are, not as paths.
	messageResolver: (object, path) => object[path] ?? null,
	messages,
}

export default createI18n(i18nOptions)

// Templates pass $t a list of field errors, or a title that has not loaded yet. vue-i18n 8 shrugged that off;
// later versions throw and blank the screen.
export function tolerateNonStrings(app) {
	// Must be added after the i18n plugin: its own mixin assigns this.$t on every component.
	app.mixin({
		beforeCreate() {
			const translate = this.$t
			this.$t = (key, ...args) => {
				const text = Array.isArray(key) ? key[0] : key
				return text === undefined || text === null || text === '' ? '' : translate(String(text), ...args)
			}
		},
	})
}
