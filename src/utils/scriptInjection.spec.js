// @vitest-environment jsdom
import { describe, expect, it } from 'vitest'
import safePopups, { cleanPopup } from '../plugins/safePopups.js'
import { webUrl } from './webUrl.js'

describe('pop-up messages', () => {
	it('cannot run script', () => {
		const { message } = cleanPopup({ message: 'Update for <img src=x onerror="alert(1)"><script>alert(2)</script>' })
		expect(message).not.toMatch(/onerror|<script/)
		expect(cleanPopup('<a href="javascript:alert(1)">x</a>')).not.toMatch(/javascript:/)
	})
	it('keep what our own messages use', () => {
		const html = '<div><input type="checkbox" id="checkDelConfig"><label for="checkDelConfig">Delete</label> <a href="https://example.org" target="_blank">docs</a></div>'
		expect(cleanPopup({ message: html }).message).toBe(html)
	})
	it('are cleaned however the pop-up is opened', () => {
		const seen = []
		const record = (p) => seen.push(p.message)
		const app = { config: { globalProperties: { $buefy: { toast: { open: record }, dialog: { confirm: record } } } } }
		safePopups.install(app)
		app.config.globalProperties.$buefy.toast.open({ message: '<img src=x onerror=alert(1)>' })
		app.config.globalProperties.$buefy.dialog.confirm({ message: '<b onclick="x()">hi</b>' })
		expect(seen).toEqual(['<img src="x">', '<b>hi</b>'])
	})
})

describe('web addresses', () => {
	it.each(['javascript:alert(1)', 'javascript://%0aalert(1)//', ' JavaScript:alert(1)', 'data:text/html,<script>', 'vbscript:x'])('refuses %s', (a) => expect(webUrl(a)).toBeNull())
	it.each(['http://nas:8989/', 'https://example.org/x?y=1', 'HTTP://NAS:81'])('allows %s', (a) => expect(webUrl(a)).toMatch(/^https?:\/\//))
})
