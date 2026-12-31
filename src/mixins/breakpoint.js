// isMobile: narrower than 768px.
export default {
	data() {
		return { windowWidth: window.innerWidth }
	},
	computed: {
		isMobile() {
			return this.windowWidth < 768
		},
	},
	mounted() {
		this.onBreakpointResize = () => (this.windowWidth = window.innerWidth)
		window.addEventListener('resize', this.onBreakpointResize)
		this.onBreakpointResize()
	},
	beforeUnmount() {
		window.removeEventListener('resize', this.onBreakpointResize)
	},
}
