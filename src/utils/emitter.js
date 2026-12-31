// The part of Vue 2's event bus the app used ($on/$off/$emit); Vue 3 has no `new Vue()` to borrow it from.
export function createEmitter() {
	const handlers = new Map()
	return {
		$on(event, fn) {
			handlers.set(event, [...(handlers.get(event) || []), fn])
		},
		$off(event, fn) {
			if (!fn) handlers.delete(event)
			else handlers.set(event, (handlers.get(event) || []).filter((h) => h !== fn))
		},
		$emit(event, ...args) {
			// A throwing listener must not stop the others (Vue's bus behaved this way).
			for (const fn of handlers.get(event) || []) {
				try {
					fn(...args)
				} catch (error) {
					console.error(error)
				}
			}
		},
	}
}
