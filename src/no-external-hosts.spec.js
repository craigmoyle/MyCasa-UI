import { expect, test } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

// The dashboard must not contact IceWhale/Zima hosts at runtime (news feed, icon CDN, ...).
const FORBIDDEN = /icon\.casaos\.io|avatars\.githubusercontent\.com|zimaspace\.com|blog\.casaos\.io|rss-to-json/

function walk(dir, out = []) {
	for (const f of readdirSync(dir)) {
		if (f === 'lang') continue // translation strings are not requests
		const p = join(dir, f)
		if (statSync(p).isDirectory()) walk(p, out)
		else if (/\.(vue|js)$/.test(f) && !f.endsWith('.spec.js')) out.push(p)
	}
	return out
}

test('no source file references a removed external host', () => {
	const hits = walk('src').filter((f) => FORBIDDEN.test(readFileSync(f, 'utf8')))
	expect(hits).toEqual([])
})
