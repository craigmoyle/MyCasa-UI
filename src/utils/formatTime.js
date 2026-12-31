// The dashboard clock: "14:05", or "2:05 PM" with twelveHour.
export function formatTime(date, twelveHour) {
	const hours = date.getHours()
	const minutes = String(date.getMinutes()).padStart(2, '0')
	if (!twelveHour) return `${String(hours).padStart(2, '0')}:${minutes}`
	return `${hours % 12 || 12}:${minutes} ${hours < 12 ? 'AM' : 'PM'}`
}
