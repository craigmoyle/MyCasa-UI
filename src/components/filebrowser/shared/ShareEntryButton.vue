<template>
	<div>

		<div v-key-click :class="{ 'active': active }" class="is-flex list-item new-list-item" @click.prevent="$emit('open')">

			<b-tooltip :active="tipVisible" :triggers="[]" always multilined position="is-top" type="is-dark">
				<template #content>
					<div class="is-flex ">
						{{ $t('Start sharing your files on the local network.') }}
						<div v-key-click class="is-clickable ml-1 is-flex is-align-items-center" :aria-label="$t('Close')" @click.stop="hideTip">
							<b-icon icon="close-xs" pack="casa"></b-icon>
						</div>
					</div>
				</template>
				<div class="cover mr-2 is-flex-shrink-0 is-flex is-align-items-center none-click">
					<b-icon icon="share" pack="casa"></b-icon>
				</div>
			</b-tooltip>
			<div><span>{{ $t('Shared') }}</span></div>

		</div>

	</div>
</template>

<script>

const sharedInitData = "shared_init_data";

export default {
	emits: ['open'],
	props: {
		active: {
			type: Boolean,
			default: false
		},
	},
	data() {
		return { tipVisible: false }
	},
	created() {

	},
	mounted() {
		this.checkInit()
		// this.showTip()
	},

	methods: {
		async checkInit() {
			try {
				const res = await this.$api.users.getCustomStorage(sharedInitData)
				const resData = res.data.data
				if (resData) {
					if (!resData.isInit) {
						this.showTip()
					}
				} else {
					this.showTip()

				}
			} catch (error) {
				console.log(error);
			}
		},
		showTip() {
			setTimeout(() => {
				this.tipVisible = true
			}, 500)
		},
		hideTip() {
			this.tipVisible = false
			this.$api.users.setCustomStorage(sharedInitData, {
				isInit: true
			})
		}
	},

}
</script>

<style lang="scss" scoped>
.fade-enter-active,
.fade-leave-active {
	transition: opacity 1s;
}

.fade-enter-from,
.fade-leave-to {
	opacity: 0;
}

.none-click {
	pointer-events: none;
}

// The icon sits at the screen's left edge: grow the tip to the right, not around the icon.
::v-deep .b-tooltip.is-top .tooltip-content {
	left: -0.5rem;
	transform: none;

	&::before {
		left: 1.25rem;
	}
}
</style>

