// Bus events app:update-begin / -error / -end for one update cycle. AppManagement up to v1.3.9 publishes -end from a
// defer but -error from a goroutine, so -error may arrive before OR just after -end: -end waits a short grace period.
import {parseUpdateEvent} from './imageUpdates.js'

export const GRACE_MS = 1500

export function createUpdateTracker({sleep = (ms) => new Promise((r) => setTimeout(r, ms)), graceMs = GRACE_MS} = {}) {
	const failed = new Map() // app name -> backend message
	return {
		begin(data) {
			const ev = parseUpdateEvent(data)
			if (ev) failed.delete(ev.name)
		},
		// -> {name, title, message} to toast, or null (no app name, or this exact failure was already recorded).
		fail(data) {
			const ev = parseUpdateEvent(data)
			if (!ev) return null
			const p = data.Properties || data.properties
			const message = p.message || ''
			if (failed.get(ev.name) === message) return null
			failed.set(ev.name, message)
			return {name: ev.name, title: ev.title, message}
		},
		// After -end: true if the cycle ended without an -error (consumes the failure record either way).
		async succeeded(name) {
			await sleep(graceMs)
			return !failed.delete(name)
		},
	}
}

// Shared by AppSection (error toast) and AppCard (success toast).
export const updateTracker = createUpdateTracker()
