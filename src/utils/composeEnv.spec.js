import { describe, expect, test } from 'vitest'
import { escapeDollars, formatDevice, formatEnvironment, parseDevice, parseEnvironment, unescapeDollars } from './composeEnv'

const values = list => parseEnvironment(list).map(row => [row.container, row.host])
const roundTrip = (environment, options) => formatEnvironment(parseEnvironment(environment, options), options)

describe('environment', () => {
	test('list form splits on the first = only', () => {
		expect(values(['B64=YWI==', 'EQ=a=b=c'])).toEqual([['B64', 'YWI=='], ['EQ', 'a=b=c']])
	})

	test('double quotes are part of the value', () => {
		expect(values({ Q: 'say "hi"' })).toEqual([['Q', 'say "hi"']])
		expect(values(['J={"a":"b"}'])).toEqual([['J', '{"a":"b"}']])
	})

	test('numbers and booleans become strings', () => {
		expect(values({ N: 42, B: false, Z: 0 })).toEqual([['N', '42'], ['B', 'false'], ['Z', '0']])
	})

	test('a key without a value stays without one; an empty value stays empty', () => {
		expect(roundTrip(['NOVALUE', 'EMPTY='])).toEqual(['NOVALUE', 'EMPTY='])
		expect(roundTrip({ NOVALUE: null, EMPTY: '' })).toEqual(['NOVALUE', 'EMPTY='])
	})

	test('typing a value into a key that had none sets it', () => {
		const rows = parseEnvironment(['NOVALUE'])
		rows[0].host = 'x'
		expect(formatEnvironment(rows)).toEqual(['NOVALUE=x'])
	})

	test('settings (compose-escaped yaml): shows literal values and writes them back escaped', () => {
		const saved = ['A=$$VALUE', 'B=a$$$$b', 'C=pa$$$$$$word']
		expect(parseEnvironment(saved, { escaped: true }).map(row => row.host)).toEqual(['$VALUE', 'a$$b', 'pa$$$word'])
		expect(roundTrip(saved, { escaped: true })).toEqual(saved)
		expect(formatEnvironment([{ container: 'N', host: 'ab$$cd' }], { escaped: true })).toEqual(['N=ab$$$$cd'])
	})

	test('install (not escaped): $ is passed through', () => {
		expect(roundTrip(['A=$PUID', 'B=$$x', 'C=${D:-e}'])).toEqual(['A=$PUID', 'B=$$x', 'C=${D:-e}'])
	})

	test('rows without key and value are dropped, no environment is an empty list', () => {
		expect(formatEnvironment([{ container: '', host: '' }])).toEqual([])
		expect(parseEnvironment(undefined)).toEqual([])
	})
})

describe('devices', () => {
	test.each(['/dev/null', '/dev/dri:/dev/dri', '/dev/zero:/dev/xz:r'])('%s survives a round trip', (device) => {
		expect(formatDevice(parseDevice(device))).toBe(device)
	})
})

test('dollar escaping is the inverse of unescaping', () => {
	expect(unescapeDollars('echo $$HOME $$$$')).toBe('echo $HOME $$')
	expect(escapeDollars('echo $HOME $$')).toBe('echo $$HOME $$$$')
})
