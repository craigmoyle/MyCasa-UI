// Regenerates every size of the product icon from src/assets/img/logo/mycasa-glyph.svg.
// Run from the repo root; the renderer is installed in the container only:
//   docker run --rm -v "$PWD":/app -w /app node:20 sh -c \
//     'npm i --silent --prefix /tmp/r @resvg/resvg-js@2.6.2 && NODE_PATH=/tmp/r/node_modules node release/icons.cjs'
const assert = require('node:assert')
const { readFileSync, writeFileSync } = require('node:fs')
const { Resvg } = require('@resvg/resvg-js')

const glyph = readFileSync('src/assets/img/logo/mycasa-glyph.svg', 'utf8')
const shapes = glyph.slice(glyph.indexOf('>') + 1, glyph.lastIndexOf('</svg>'))

// The drawing spans x 0.4..27.6 and y 1.4..24, so its centre is (14, 12.7). `side` is the square around it.
const svg = (size, side, { bg = '', rx = 0, body = shapes } = {}) => {
	const x = 14 - side / 2
	const y = +(12.7 - side / 2).toFixed(2)
	const rect = bg && `\n\t<rect x="${x}" y="${y}" width="${side}" height="${side}" rx="${rx}" ${bg}/>`
	return `<svg width="${size}" height="${size}" viewBox="${x} ${y} ${side} ${side}" xmlns="http://www.w3.org/2000/svg">${rect}${body}</svg>\n`
}
// Light tile behind the glyph, for home screens (iOS would otherwise fill transparency with black).
const tile = (size, rx) => svg(size, 40, {
	rx,
	bg: 'fill="url(#t)"',
	body: `\n\t<linearGradient id="t" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#F7FAFC"/><stop offset="1" stop-color="#EDEFF2"/></linearGradient>${shapes}`,
})

const png = (source, size) => {
	const out = new Resvg(source).render().asPng()
	assert.strictEqual(out.readUInt32BE(16), size)
	assert.strictEqual(out.readUInt32BE(20), size)
	return out
}

// ICO container with PNG entries.
const ico = (sizes) => {
	const images = sizes.map((s) => png(svg(s, 28), s))
	const head = Buffer.alloc(6 + 16 * sizes.length)
	head.writeUInt16LE(1, 2)
	head.writeUInt16LE(sizes.length, 4)
	let offset = head.length
	images.forEach((img, i) => {
		const at = 6 + 16 * i
		head.writeUInt8(sizes[i], at)
		head.writeUInt8(sizes[i], at + 1)
		head.writeUInt16LE(1, at + 4)
		head.writeUInt16LE(32, at + 6)
		head.writeUInt32LE(img.length, at + 8)
		head.writeUInt32LE(offset, at + 12)
		offset += img.length
	})
	return Buffer.concat([head, ...images])
}

writeFileSync('public/favicon.svg', svg(128, 28))
writeFileSync('public/favicon.ico', ico([16, 32, 48]))
writeFileSync('public/img/icon/apple-touch-icon.png', png(tile(180, 0), 180))
writeFileSync('public/img/icon/android-chrome-192x192.png', png(tile(192, 8), 192))
writeFileSync('public/img/icon/android-chrome-512x512.png', png(tile(512, 8), 512))
writeFileSync('public/img/icon/mstile-150x150.png', png(tile(150, 0), 150))

// Loading placeholder of an app card: the same glyph in greys.
const grey = shapes.replace('fill="#0067C2"', 'fill="#ACB8C3"').replaceAll('#4CE7FF', '#EDF0F2')
writeFileSync('src/assets/img/app/sk_icon.svg', svg(64, 40, { bg: 'opacity="0.6" fill="#8595A3"', rx: 7.5, body: grey }))
