const defaultBaseUrl = () => `${location.protocol === 'https:' ? 'wss:' : 'ws:'}//${location.host}`

// The message bus streams every event and action as one JSON text frame each. Browsers can't set
// headers on a WebSocket, so the access token goes in the query. Nothing is opened until connect(),
// because the token may not exist yet (pre-login) or may change (login/refresh).
export function createMessageBusSocket({
	WebSocket = globalThis.WebSocket,
	storage = {getItem: (k) => localStorage.getItem(k)},
	baseUrl = defaultBaseUrl,
	page = globalThis.document,
} = {}) {
	const listeners = new Map()
	let ws = null
	let timer = null
	let delay = 1000

	const dispatch = ({data}) => {
		let message
		try {
			message = JSON.parse(data)
		} catch (error) {
			console.error('message bus: bad frame', error)
			return
		}
		[...listeners.get(message?.Name) || []].forEach((fn) => fn(message))
	}

	// Opens a socket with the token of this moment; false without one.
	const open = () => {
		const token = storage.getItem('access_token')
		if (!token) return false
		ws = new WebSocket(`${baseUrl()}/v2/message_bus/stream?token=${encodeURIComponent(token)}`)
		ws.onmessage = dispatch
		ws.onopen = () => { delay = 1000 }
		// A failed or lost connection ends here: try again, waiting longer each time.
		ws.onclose = () => {
			ws = null
			timer = setTimeout(() => {
				timer = null
				open()
			}, delay)
			delay = Math.min(delay * 2, 10000)
		}
		return true
	}

	// Closes without retrying.
	const drop = () => {
		clearTimeout(timer)
		timer = null
		if (!ws) return
		ws.onopen = ws.onmessage = ws.onclose = null
		ws.close()
		ws = null
	}

	// A phone that slept can be left with a socket that is dead but never says so: start afresh when the page returns.
	page?.addEventListener('visibilitychange', () => {
		if (page.visibilityState !== 'visible' || (!ws && !timer)) return
		drop()
		delay = 1000
		open()
	})

	return {
		socket: {
			on(name, fn) {
				if (!listeners.has(name)) listeners.set(name, new Set())
				listeners.get(name).add(fn)
			},
			off(name, fn) {
				listeners.get(name)?.delete(fn)
			},
		},
		// Connect with the current token; no-op without one or when already connected.
		connect() {
			if (ws) return true
			clearTimeout(timer)
			timer = null
			return open()
		},
		disconnect() {
			drop()
			delay = 1000
		},
	}
}

export default createMessageBusSocket()
