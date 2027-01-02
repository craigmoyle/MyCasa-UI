<!--
	Native scroll-snap carousel. Children of the default slot are the slides.
	Set --mc-carousel-per-view and --mc-carousel-gap on or above it.
-->
<script>
import { nearest, snapPositions } from '@/utils/carousel.js'
import { reducedMotion } from '@/utils/reducedMotion.js'

export default {
	emits: ['arrow', 'change'],
	name: 'Carousel',
	props: {
		autoplay: { type: Boolean, default: false },
		dots: { type: Boolean, default: false },
	},
	data() {
		return { positions: [0], index: 0 }
	},
	mounted() {
		// Also fires when a hidden carousel is first shown.
		this.observer = new ResizeObserver(() => this.measure())
		this.observer.observe(this.$refs.track)
		if (this.autoplay && !reducedMotion()) {
			this.timer = setInterval(() => {
				this.goTo(this.index < this.positions.length - 1 ? this.index + 1 : 0)
			}, 3000)
		}
		this.measure()
	},
	updated() {
		this.measure()
	},
	beforeUnmount() {
		this.observer.disconnect()
		this.stop()
	},
	methods: {
		measure() {
			const track = this.$refs.track
			const slides = Array.from(track.children)
			const offsets = slides.map(slide => slide.offsetLeft - slides[0].offsetLeft)
			const positions = snapPositions(offsets, track.scrollWidth - track.clientWidth)
			// Assign only on change: this also runs from updated().
			if (positions.join() !== this.positions.join()) this.positions = positions
			this.index = nearest(this.positions, track.scrollLeft)
		},
		goTo(index) {
			// Two frames: after a slide is inserted the browser re-snaps to the old one, which would undo an immediate scroll.
			requestAnimationFrame(() => requestAnimationFrame(() => {
				if (!this.$refs.track) return
				this.measure()
				const left = this.positions[Math.max(0, Math.min(index, this.positions.length - 1))]
				this.$refs.track.scrollTo({ left, behavior: reducedMotion() ? 'auto' : 'smooth' })
			}))
		},
		onScroll() {
			const index = nearest(this.positions, this.$refs.track.scrollLeft)
			if (index === this.index) return
			this.index = index
			this.$emit('change', index)
		},
		// Autoplay stays stopped once the user navigates.
		stop() {
			clearInterval(this.timer)
		},
		// A touch or pen press starts a swipe; a mouse click on a slide does not navigate.
		onPointer(event) {
			if (event.pointerType !== 'mouse') this.stop()
		},
		onWheel(event) {
			if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) this.stop()
		},
		onArrow(step) {
			this.stop()
			this.goTo(this.index + step)
			this.$emit('arrow')
		},
		onDot(index) {
			this.stop()
			this.goTo(index)
		},
	},
}
</script>

<template>
	<div class="mc-carousel">
		<div ref="track" class="mc-carousel-track" @pointerdown="onPointer" @scroll.passive="onScroll" @wheel.passive="onWheel">
			<slot />
		</div>
		<button :disabled="index === 0" aria-label="Previous slide" class="mc-carousel-arrow is-prev" type="button"
			@click="onArrow(-1)">
			<slot name="prev"><i class="mdi mdi-chevron-left" /></slot>
		</button>
		<button :disabled="index >= positions.length - 1" aria-label="Next slide" class="mc-carousel-arrow is-next"
			type="button" @click="onArrow(1)">
			<slot name="next"><i class="mdi mdi-chevron-right" /></slot>
		</button>
		<div v-if="dots && positions.length > 1" class="mc-carousel-dots">
			<button v-for="(position, i) in positions" :key="i" :aria-label="`Go to slide ${i + 1}`"
				:class="{ 'is-active': i === index }" type="button" @click="onDot(i)" />
		</div>
	</div>
</template>

<style lang="scss">
.mc-carousel {
	position: relative;
}

.mc-carousel-track {
	display: flex;
	gap: var(--mc-carousel-gap, 16px);
	overflow-x: auto;
	overscroll-behavior-x: contain;
	scroll-snap-type: x mandatory;
	scrollbar-width: none;

	&::-webkit-scrollbar {
		display: none;
	}

	> * {
		flex: 0 0 calc((100% - (var(--mc-carousel-per-view, 1) - 1) * var(--mc-carousel-gap, 16px)) / var(--mc-carousel-per-view, 1));
		min-width: 0;
		scroll-snap-align: start;
	}
}

.mc-carousel-arrow {
	position: absolute;
	top: 50%;
	transform: translateY(-50%);
	z-index: 2;
	display: flex;
	align-items: center;
	justify-content: center;
	width: 15px;
	height: 24px;
	padding: 0;
	border: 0;
	background: none;
	color: #007aff;
	font-size: 2.75rem;
	cursor: pointer;
	transition: opacity 0.3s;

	&.is-prev {
		left: -20px;
	}

	&.is-next {
		right: -20px;
	}

	&:disabled {
		opacity: 0;
		pointer-events: none;
	}
}

.mc-carousel-dots {
	position: relative;
	bottom: 10px;
	box-sizing: border-box;
	height: 16px;
	padding-top: 9px;
	display: flex;
	align-items: flex-start;
	justify-content: center;

	button {
		position: relative;
		width: 2rem;
		height: 0.25rem;
		margin: 0 0.25rem;
		padding: 0;
		border: 0;
		border-radius: 0.125rem;
		background: rgba(255, 255, 255, 0.4);
		cursor: pointer;

		// Larger hit area than the visible bar.
		&::after {
			content: '';
			position: absolute;
			top: -0.875rem;
			left: 0;
			width: 2rem;
			height: 2rem;
		}

		&.is-active {
			background: #fff;
		}
	}
}
</style>
