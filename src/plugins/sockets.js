// `sockets: {'event'() {}}` component option on the message-bus socket; listeners live as long as the component.
export function createSocketsMixin(socket) {
	return {
		created() {
			const listeners = Object.entries(this.$options.sockets || {}).map(([event, fn]) => [event, fn.bind(this)])
			listeners.forEach(([event, fn]) => socket.on(event, fn))
			this.$socketListeners = listeners
		},
		beforeUnmount() {
			this.$socketListeners.forEach(([event, fn]) => socket.off(event, fn))
		},
	}
}

export const mergeSockets = (inherited, own) => (inherited || own ? { ...inherited, ...own } : undefined)
