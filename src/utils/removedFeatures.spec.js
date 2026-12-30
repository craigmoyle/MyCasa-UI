import { describe, expect, test } from 'vitest'
import { renderMarkdown } from './markdown.js'
import { inlineFileUrl, opensInBrowser } from './openInBrowser.js'

describe('markdown for app descriptions and tips', () => {
	test('links open in a new tab', () => {
		expect(renderMarkdown('[docs](https://example.org)')).toContain('<a target="_blank" rel="noopener noreferrer" href="https://example.org">docs</a>')
	})
	test('line breaks in tips are kept and nothing renders as nothing', () => {
		expect(renderMarkdown('user\npassword')).toContain('user<br>')
		expect(renderMarkdown(undefined)).toBe('')
	})
})

describe('files handed to the browser', () => {
	test.each(['a.pdf', 'b.DOCX', 'c.xlsx', 'd.pptx'])('%s', (name) => expect(opensInBrowser(name)).toBe(true))
	test.each(['notes.md', 'data.csv', 'pdf', 'movie.mp4', ''])('%s stays in the app', (name) => expect(opensInBrowser(name)).toBe(false))
})

describe('inline file address', () => {
	test('escapes names that would break the query', () => {
		expect(inlineFileUrl('http://nas/v1/', '/DATA/a & b#1.pdf', 't')).toBe('http://nas/v1/file?path=%2FDATA%2Fa+%26+b%231.pdf&token=t')
	})
})
