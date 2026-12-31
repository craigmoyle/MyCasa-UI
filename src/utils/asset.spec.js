// Vite cannot warn about a wrong path built at run time, so every literal one is checked here.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, test } from 'vitest'
import { asset } from './asset.js'
import { WALLPAPERS } from './wallpapers.js'

const sources = (dir) => readdirSync(dir).flatMap((name) => {
	const path = join(dir, name)
	return statSync(path).isDirectory() ? sources(path) : /\.(vue|js)$/.test(name) && !name.endsWith('.spec.js') ? [path] : []
})

describe('bundled assets', () => {
	test('every literal path resolves', () => {
		const paths = sources('src').flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/asset\((['"`])([^'"`$]+)\1\)/g)].map((m) => m[2]))
		expect(paths.length).toBeGreaterThan(30)
		expect(paths.filter((path) => !asset(path))).toEqual([])
		expect(readFileSync('src/assets/img/app/default.svg', 'utf8')).toContain('<svg')
	})
	test('the built-in wallpapers are where saved settings expect them', () => {
		expect(WALLPAPERS.filter((url) => !existsSync(`public${url}`))).toEqual([])
	})
})
