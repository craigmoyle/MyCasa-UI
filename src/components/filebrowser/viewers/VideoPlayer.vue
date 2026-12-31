<template>
	<div class="overlay common-modal-background">
		<header class="modal-card-head">
			<div class="is-flex-grow-1 is-flex">
				<!-- Title Start -->
				<h3 class="title is-5 one-line mr-4">{{ item.name }}</h3>
				<!-- Title End -->
			</div>
			<div class="is-flex is-align-items-center">
				<!-- Download File Button Start -->
				<b-button icon-left="downloads-outline" icon-pack="casa" type="is-primary" size="is-small"
					:label="$t('Download')" class="mr-2" rounded @click="download" />
				<!-- Download File Button End -->

				<!-- Close Button Start -->
				<div class="close-button" @click="$emit('close')">
					<b-icon icon="close-outline" pack="casa"></b-icon>
				</div>
				<!-- Close File Button End -->
			</div>
		</header>

		<!-- Player Start -->
		<div class="is-flex is-justify-content-center is-align-items-center is-flex-grow-1 v-container video pt-4 pb-5">
			<audio v-if="isAudio" :key="item.path" :src="getFileUrl(item)" autoplay class="player-audio" controls />
			<video v-else :key="item.path" :src="getFileUrl(item)" autoplay class="player" controls playsinline />
		</div>
		<!-- Player End -->
	</div>
</template>

<script>
import { mixin, typeMap } from "@/mixins/mixin";

export default {
	emits: ['close'],
	mixins: [mixin],
	props: {
		item: {
			type: Object,
			default: () => {
				return {
					path: "",
					name: "",
				};
			},
		},
		list: {
			type: Array,
			default: () => {
				return [];
			},
		},
	},
	computed: {
		isAudio() {
			const ext = this.getFileExt(this.item).toLowerCase();
			return typeMap["audio-x-generic"].includes(ext);
		},
	},
};
</script>
<style lang="scss" scoped>
.player {
	max-height: 100%;
	max-width: 100%;
	width: 100%;
}

.player-audio {
	width: 100%;
	max-width: 80rem;
}
</style>
