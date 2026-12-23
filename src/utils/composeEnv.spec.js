import { describe, expect, test } from 'vitest'
import { escapeDollars, escapeInstallDollars, formatDevice, formatEnvironment, parseDevice, parseEnvironment, unescapeDollars } from './composeEnv'

const values = list => parseEnvironment(list).map(row => [row.container, row.host])
// Settings ('update') and install read the same way; they differ in what a `$` may stay on the way out
const settings = { escape: escapeDollars }
const install = { escape: escapeInstallDollars }
const roundTrip = (environment, options = install) => formatEnvironment(parseEnvironment(environment), options)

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
		expect(parseEnvironment(saved).map(row => row.host)).toEqual(['$VALUE', 'a$$b', 'pa$$$word'])
		expect(roundTrip(saved, settings)).toEqual(saved)
		expect(formatEnvironment([{ container: 'N', host: 'ab$$cd' }], settings)).toEqual(['N=ab$$$$cd'])
	})

	test('install: a typed $ is literal, so it reaches the container', () => {
		const typed = ['pa$word', 'pa$$word', '$2y$05$abc', 'a$', '$TZX', '$PUID_2', '${NOPE:-e}']
		const written = formatEnvironment(typed.map(host => ({ container: 'P', host })), install)
		expect(written).toEqual(['P=pa$$word', 'P=pa$$$$word', 'P=$$2y$$05$$abc', 'P=a$$', 'P=$$TZX', 'P=$$PUID_2', 'P=$${NOPE:-e}'])
		expect(parseEnvironment(written).map(row => row.host)).toEqual(typed)
	})

	test('install: references to CasaOS variables stay variables', () => {
		const store = ['U=$PUID', 'G=${PGID}', 'Z=$TZ', 'D=/DATA/AppData/$AppID', 'N=$DefaultUserName', 'W=${DefaultPassword}', 'P=${WEBUI_PORT:-80}']
		expect(roundTrip(store)).toEqual(store)
	})

	test('install: a compose file imported with $$ keeps it', () => {
		expect(roundTrip(['A=pa$$word', 'B=u:$$apr1$$x'])).toEqual(['A=pa$$word', 'B=u:$$apr1$$x'])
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
