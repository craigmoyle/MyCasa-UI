import { posix } from 'node:path'
import { describe, expect, test } from 'vitest'
import { joinPath } from './joinPath.js'

describe('joinPath matches path.posix.join', () => {
	test.each([
		['/DATA', 'a.txt'], ['/DATA/', 'a.txt'], ['/', 'a'], ['', 'a'], ['/DATA', ''], ['', ''],
		['/DATA', '../etc'], ['/DATA', '../../..'], ['a', '../..'], ['/DATA', './x//y/'], ['/DATA', 'dir/'],
		['/DATA', 'name with space & #.txt'], ['/DATA', '..hidden'],
	])('%j + %j', (a, b) => expect(joinPath(a, b)).toBe(posix.join(a, b)))
})
