import { expect, test } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

// The dashboard must not contact IceWhale/Zima hosts at runtime (news feed, icon CDN, ...).
const FORBIDDEN = /icon\.casaos\.io|avatars\.githubusercontent\.com|zimaspace\.com|blog\.casaos\.io|rss-to-json/

function walk(dir, out = [], types = /\.(vue|js)$/) {
	for (const f of readdirSync(dir)) {
		const p = join(dir, f)
		if (statSync(p).isDirectory()) walk(p, out, types)
		else if (types.test(f) && !f.endsWith('.spec.js')) out.push(p)
	}
	return out
}

test('no source file references a removed external host', () => {
	// translation strings are not requests
	const hits = walk('src').filter((f) => !f.includes('/lang/')).filter((f) => FORBIDDEN.test(readFileSync(f, 'utf8')))
	expect(hits).toEqual([])
})

// MyCasa links to its own repository: no IceWhale GitHub or Discord link may come back (translations included).
const UPSTREAM_LINKS = /discord\.(gg|com)|(github|githubusercontent)\.com\/IceWhaleTech|(awesome|wiki)\.casaos\.io/i

test('no upstream GitHub, Discord, wiki or store-list link', () => {
	const files = [...walk('src', [], /\.(vue|js|json|css|scss)$/), ...walk('public', [], /\.(html|js|json|css|webmanifest|xml)$/)]
	expect(files.filter((f) => UPSTREAM_LINKS.test(readFileSync(f, 'utf8')))).toEqual([])
})
