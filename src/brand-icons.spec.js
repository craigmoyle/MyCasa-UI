import { expect, test } from 'vitest'
import { existsSync, readFileSync } from 'node:fs'

// The product's own icon is the MyCasa house glyph (release/icons.cjs generates the sizes).
const GLYPH = 'M5 12.2 14 5l9 7.2'

test('every vector copy of the product icon is the house glyph', () => {
	const files = ['src/assets/img/logo/mycasa-glyph.svg', 'public/favicon.svg', 'src/assets/img/app/sk_icon.svg',
		...['desktop', 'notebook', 'tablet', 'iPhone'].flatMap((d) => [`${d}_online`, `${d}_offline`]).concat('mobile_online')
			.map((n) => `src/assets/img/drop/${n}.svg`)]
	expect(files.filter((f) => !readFileSync(f, 'utf8').includes(GLYPH))).toEqual([])
})

const pngSize = (b) => `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}`

test('linked raster icons exist at the declared sizes', () => {
	const manifest = JSON.parse(readFileSync('public/site.webmanifest', 'utf8'))
	const icons = [...manifest.icons.map((i) => [i.src, i.sizes]),
		['/img/icon/apple-touch-icon.png', '180x180'], ['/img/icon/mstile-150x150.png', '150x150']]
	for (const [src, size] of icons) expect(pngSize(readFileSync('public' + src)), src).toBe(size)

	const ico = readFileSync('public/favicon.ico')
	expect(Array.from({ length: ico.readUInt16LE(4) }, (_, i) => ico[6 + i * 16])).toEqual([16, 32, 48])
})

test('the CasaOS logo files are gone', () => {
	const old = ['src/assets/img/logo/casa-white.svg', 'public/img/icon/safari-pinned-tab.svg',
		'public/img/icon/favicon-16x16.png', 'public/img/icon/favicon-32x32.png']
	expect(old.filter((f) => existsSync(f))).toEqual([])
})
