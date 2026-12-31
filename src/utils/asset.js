// Address of a bundled image (or contents of a bundled animation) by its path under src/assets.
const images = import.meta.glob('../assets/{img,background}/**/*.{svg,png,jpg,jpeg,gif}', { eager: true, query: '?url', import: 'default' })
const animations = import.meta.glob('../assets/ani/*.json', { eager: true, import: 'default' })

export function asset(path) {
	return images[`../assets/${path}`] ?? animations[`../assets/${path}`]
}
