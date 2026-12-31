// v-animate-css="{classes, duration, delay}": plays an animate.css animation once when the element appears.
export default {
	beforeMount(el, { value }) {
		const { classes, duration, delay } = typeof value === 'string' ? { classes: value } : value
		if (duration) el.style.animationDuration = `${duration}ms`
		if (delay) el.style.animationDelay = `${delay}ms`
		const names = classes.split(' ').filter(Boolean)
		el.classList.add('animated', ...names)
		el.addEventListener('animationend', (event) => event.target === el && el.classList.remove(...names))
	},
}
