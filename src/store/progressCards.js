// Which apps may have a progress card on the dashboard. A card closes on the app's -end or -error event. Progress
// arriving after that is dropped, and a card that hears nothing (a lost end event: sleeping browser, restarted
// service) expires.
export const STALE_MS = 10 * 60 * 1000 // longer than the longest silent phase, AppManagement's 5 min start-up watch

const appName = (event) => event?.Properties?.['app:name']

export function createProgressCards(remove, {staleMs = STALE_MS} = {}) {
	const finished = new Set()
	const timers = new Map()
	const disarm = (name) => {
		clearTimeout(timers.get(name))
		timers.delete(name)
	}
	return {
		begin(event) {
			finished.delete(appName(event))
		},
		// -> false: don't create or refresh the card
		show(name) {
			if (!name || finished.has(name)) return false
			disarm(name)
			timers.set(name, setTimeout(() => {
				timers.delete(name)
				remove(name)
			}, staleMs))
			return true
		},
		end(event) {
			const name = appName(event)
			if (!name) return
			finished.add(name)
			disarm(name)
			remove(name)
		},
		stop() {
			timers.forEach(clearTimeout)
			timers.clear()
		},
	}
}
