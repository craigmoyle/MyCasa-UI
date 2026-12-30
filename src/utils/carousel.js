// Scroll offsets the track can rest at: one per slide, until the end is reached.
export function snapPositions(offsets, max) {
	const positions = []
	for (const offset of offsets) {
		const position = Math.max(0, Math.min(offset, max))
		if (!positions.length || position - positions[positions.length - 1] > 1) positions.push(position)
	}
	return positions.length ? positions : [0]
}

export function nearest(positions, x) {
	return positions.reduce((best, p, i) => (Math.abs(p - x) < Math.abs(positions[best] - x) ? i : best), 0)
}
