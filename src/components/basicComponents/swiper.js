// Vue 2 wrapper for Swiper 12, which ships no Vue 2 adapter.
// Keeps the parts of vue-awesome-swiper this app used: options, $swiper, ready, observer-update.
import SwiperCore from 'swiper'
import { Autoplay, Navigation, Pagination } from 'swiper/modules'

export const Swiper = {
	name: 'Swiper',
	props: { options: { type: Object, default: () => ({}) } },
	mounted() {
		this.$swiper = new SwiperCore(this.$el, {
			...this.options,
			modules: [Autoplay, Navigation, Pagination],
		})
		this.$swiper.on('observerUpdate', () => this.$emit('observer-update', this.$swiper))
		this.$emit('ready', this.$swiper)
	},
	updated() {
		this.$swiper.update()
	},
	beforeDestroy() {
		this.$swiper.destroy(true, true)
	},
	render(h) {
		return h('div', { staticClass: 'swiper' }, [
			h('div', { staticClass: 'swiper-wrapper' }, this.$slots.default),
			this.$slots.pagination,
			this.$slots['button-prev'],
			this.$slots['button-next'],
		])
	},
}

export const SwiperSlide = {
	name: 'SwiperSlide',
	render(h) {
		return h('div', { staticClass: 'swiper-slide' }, this.$slots.default)
	},
}
