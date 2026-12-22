import ioClient from 'socket.io-client'

// The message bus requires the access token on every Socket.IO request. Browsers can't set
// headers, so it goes in the `token` query parameter. The socket is created disconnected
// because the token may not exist yet (pre-login) or may change (login/refresh).
export function createMessageBusSocket({io = ioClient, storage = {getItem: (k) => localStorage.getItem(k)}} = {}) {
	const getToken = () => storage.getItem('access_token')
	const socket = io({
		autoConnect: false,
		transports: ['websocket', 'polling'],
		path: '/v2/message_bus/socket.io/',
	})

	// socket.io-client v2 re-reads opts.query on each (re)connect, so refresh it every attempt.
	socket.io.on('reconnect_attempt', () => {
		socket.io.opts.query = {token: getToken()}
	})

	return {
		socket,
		// Connect with the current token; no-op without one or when already connected.
		connect() {
			const token = getToken()
			if (!token) return false
			socket.io.opts.query = {token}
			if (!socket.connected) socket.connect()
			return true
		},
		disconnect() {
			socket.disconnect()
		},
	}
}

export default createMessageBusSocket()
