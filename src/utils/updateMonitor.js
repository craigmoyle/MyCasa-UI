// Follows a system update started from the UI until it has an outcome.
// The update stops every service (the gateway is gone for about 2 minutes) and the restarted user-service has a new
// signing key, so no old token survives it and the final marker in the log usually cannot be read. This uses plain
// fetch on purpose: the app's axios interceptor would try to refresh the session and log out in the middle of it.

export const LOG_URL = '/v1/file/content?path=' + encodeURIComponent('/var/log/casaos/upgrade.log')
export const REFRESH_URL = '/v1/users/refresh'
export const TIMEOUT_MS = 15 * 60 * 1000
export const SETTLE_MS = 5000
const FINAL = ['success', 'restarted', 'failed', 'timeout']

// While true, the axios interceptor neither refreshes nor logs out on 401 (see service.js).
export const updateSession = {active: false}

// seen: {log} | {sessionsGone: true} | {unreachable: true} | {}
export function nextState({startedAt, goneAt}, seen, now) {
	if (seen.log?.includes('CasaOS upgrade successfully')) return {startedAt, phase: 'success'}
	if (seen.log?.includes('CasaOS upgrade failed')) return {startedAt, phase: 'failed'}
	if (now - startedAt >= TIMEOUT_MS) return {startedAt, phase: 'timeout'}
	if (seen.sessionsGone) {
		const since = goneAt ?? now
		return {startedAt, goneAt: since, phase: now - since >= SETTLE_MS ? 'restarted' : 'restarting'}
	}
	return {startedAt, phase: seen.unreachable ? 'restarting' : 'running'}
}

export async function pollUpdate(fetchFn, storage) {
	const request = (url, options) => fetchFn(url, {cache: 'no-store', signal: AbortSignal.timeout(5000), ...options})
	try {
		const res = await request(`${LOG_URL}&timestamp=${Date.now()}`, {headers: {Authorization: storage.getItem('access_token') || ''}})
		if (res.ok) return {log: String((await res.json()).data || '')}
		if (res.status !== 401) return {unreachable: true}
		// Expired token or new signing key? Only the latter also rejects the refresh token.
		const refresh = await request(REFRESH_URL, {
			method: 'POST',
			headers: {'Content-Type': 'application/json'},
			body: JSON.stringify({refresh_token: storage.getItem('refresh_token')}),
		})
		if (refresh.status === 401) return {sessionsGone: true}
		const body = refresh.ok && await refresh.json()
		if (body.success !== 200) return {unreachable: true}
		for (const k of ['access_token', 'refresh_token', 'expires_at']) storage.setItem(k, body.data[k])
		return {}
	} catch {
		return {unreachable: true}
	}
}

// Polls until a final phase. onState(state, seen) after every poll. Returns stop().
export function monitorUpdate({onState, fetchFn = (...a) => fetch(...a), storage = localStorage, interval = 1000}) {
	let state = {phase: 'running', startedAt: Date.now()}
	let timer
	let stopped = false
	updateSession.active = true
	const tick = async () => {
		const seen = await pollUpdate(fetchFn, storage)
		if (stopped) return
		state = nextState(state, seen, Date.now())
		// After success/restart the session stays owned: the page reloads into the login screen.
		if (state.phase === 'failed' || state.phase === 'timeout') updateSession.active = false
		onState(state, seen)
		if (!FINAL.includes(state.phase)) timer = setTimeout(tick, interval)
	}
	tick()
	return () => {
		stopped = true
		clearTimeout(timer)
		updateSession.active = false
	}
}

export function formatElapsed(ms) {
	const s = Math.floor(ms / 1000)
	return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
}
