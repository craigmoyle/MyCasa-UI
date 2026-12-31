
<template>
	<div class="modal-card">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{$t('Update completed')}}</h3>
			</div>
			<b-icon class="close-button" icon="close-outline" pack="casa" @click="$emit('close');" />
		</header>
		<!-- Modal-Card Header End -->
		<!-- Modal-Card Body Start -->
		<section class="modal-card-body ">
			<div class="node-card  mt-5 mb-5">
				<div class="update-info-container  is-size-14px " v-dompurify-html="markdownToHtml"></div>
			</div>
		</section>
		<!-- Modal-Card Body End -->
	</div>
</template>

<script>
import { marked } from 'marked'

export default {
	emits: ['close'],
	props: {
		changeLog: {
			type: String,
			default: ""
		},
	},
	data() {
		return {
			markdown: ``
		};
	},
	computed: {
		markdownToHtml() {
			return marked.parse(this.changeLog);
		}
	}
}
</script>

<style lang="scss">
.update-info-container {
	overflow: hidden;
	min-height: 20rem;
	background: #f8f8f8;
	border: 1px solid rgba(0, 0, 0, 0.1);
	border-radius: 0.75rem;
	padding: 1.5rem;

	h1,
	h2,
	h3,
	h4,
	h5,
	h6 {
		font-weight: bold;
		margin-bottom: 0.4rem;
	}

	h1 {
		font-size: 2em;
	}

	h2 {
		font-size: 1.5em;
	}

	h3 {
		font-size: 1.17em;
	}

	h4 {
		font-size: 1em;
	}

	h5 {
		font-size: 0.83em;
	}

	h6 {
		font-size: 0.67em;
	}

	ul {
		margin-bottom: 0.5em;

		li {
			list-style: disc;
			margin-left: 1rem;
		}
	}
}
</style>