import lottie from 'lottie-web'
import { h } from 'vue'

export default {
	name: 'LottieAnimation',
	props: { animationData: { type: Object, required: true }, autoPlay: Boolean, loop: Boolean },
	emits: ['complete'],
	mounted() {
		// lottie writes into the data it is given, so it gets a copy.
		this.animation = lottie.loadAnimation({ container: this.$el, renderer: 'svg', autoplay: this.autoPlay, loop: this.loop, animationData: JSON.parse(JSON.stringify(this.animationData)) })
		this.animation.addEventListener('complete', () => this.$emit('complete'))
	},
	beforeUnmount() {
		this.animation.destroy()
	},
	render: () => h('div', { class: 'lottie-animation' }),
}
