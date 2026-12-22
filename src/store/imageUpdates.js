// Image update awareness: shared state + pure helpers. Backend contract: AppManagement
// GET /v2/app_management/compose/updates (summary), POST .../updates/check (start a run).

const POLL_MS = 2000
const POLL_MAX = 30
const UPDATE_STATUSES = ['update_available', 'newer_tag_available']

// Short form of a digest ("sha256:0123456789ab"); tags and anything else pass through.
export function shortDigest(digest) {
	if (!digest) return ''
	const m = /^([a-z0-9]+):([0-9a-f]+)$/i.exec(digest)
	return m ? `${m[1]}:${m[2].slice(0, 12)}` : digest
}

// What to show for one side (current/latest). A "digest" update keeps the tag, so show the digest there.
export function refLabel(ref, kind) {
	if (!ref) return ''
	const digest = shortDigest(ref.digest)
	return kind === 'tag' ? ref.tag || digest : digest || ref.tag || ''
}

// One entry per service that has an update, ready for the tooltip.
export function updateLines(app) {
	return ((app && app.services) || [])
		.filter((s) => UPDATE_STATUSES.includes(s.status))
		.map((s) => {
			const kind = s.status === 'newer_tag_available' ? 'tag' : 'digest'
			return {
				service: s.service,
				image: s.image,
				kind,
				current: refLabel(s.current, kind),
				latest: refLabel(s.latest, kind),
			}
		})
}

// Event payload -> {key, name, title} or null. Properties are all strings; app:title may be a JSON language map.
export function parseUpdateEvent(data) {
	const p = (data && (data.Properties || data.properties)) || {}
	const name = p['app:name']
	if (!name) return null
	let title = p['app:title'] || name
	if (typeof title === 'string' && title.startsWith('{')) {
		try {
			const t = JSON.parse(title)
			title = t.en_us || t.en_US || Object.values(t)[0] || name
		} catch (e) {
			// keep the raw string
		}
	}
	return {name, title, key: [name, p['image:name'], p['image:latest']].join('|')}
}

export function createImageUpdatesModule(getApi, {sleep = (ms) => new Promise((r) => setTimeout(r, ms))} = {}) {
	const notified = new Set() // toast dedupe per page session; the backend already emits once per transition
	return {
		namespaced: true,
		state: () => ({
			supported: true, // false after 404/501 (older backend): UI shows nothing
			summary: null,
			checking: false, // a user/UI-triggered check is in flight
		}),
		getters: {
			apps: (s) => (s.summary && s.summary.apps) || [],
			count: (s, g) => g.apps.filter((a) => a.update_available).length,
			// app_id -> app entry
			forApp: (s, g) => (id) => g.apps.find((a) => a.app_id === id && a.update_available),
			busy: (s) => s.checking || !!(s.summary && s.summary.checking),
			visible: (s) => s.supported && !(s.summary && s.summary.enabled === false),
		},
		mutations: {
			SET_SUMMARY: (s, v) => (s.summary = v),
			SET_SUPPORTED: (s, v) => (s.supported = v),
			SET_CHECKING: (s, v) => (s.checking = v),
		},
		actions: {
			// Never throws: errors leave the previous summary in place.
			async fetch({commit, state}) {
				if (!state.supported) return
				try {
					const res = await getApi().getUpdates()
					const data = res && res.data && res.data.data
					if (data && typeof data === 'object') commit('SET_SUMMARY', data)
				} catch (e) {
					const status = e && e.response && e.response.status
					if (status === 404 || status === 501) commit('SET_SUPPORTED', false)
				}
			},
			// Start a check (all apps, or one with appId), then poll until the backend run finished. Resolves true if started.
			async check({commit, dispatch, state, getters}, appId) {
				if (!state.supported || state.checking) return false
				commit('SET_CHECKING', true)
				try {
					await getApi().check(appId)
				} catch (e) {
					commit('SET_CHECKING', false)
					return false
				}
				try {
					for (let i = 0; i < POLL_MAX; i++) {
						await sleep(POLL_MS)
						await dispatch('fetch')
						if (!(state.summary && state.summary.checking)) break
					}
				} finally {
					commit('SET_CHECKING', false)
				}
				return true
			},
			// Bus event: refresh, and return {name, title} to toast once per (app, image, latest), else null.
			async onUpdateAvailable({dispatch}, data) {
				const ev = parseUpdateEvent(data)
				await dispatch('fetch')
				if (!ev || notified.has(ev.key)) return null
				notified.add(ev.key)
				return {name: ev.name, title: ev.title}
			},
		},
	}
}
