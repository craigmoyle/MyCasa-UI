<template>
	<div class="modal-card">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{ $t('Tips') }}</h3>
			</div>
			<div>
				<div class="is-flex is-align-items-center">
					<b-icon class="close-button" icon="close-outline" pack="casa" v-key-click :aria-label="$t('Close')" @click="$emit('close');" />
				</div>
			</div>
		</header>
		<!-- Modal-Card Header End -->

		<!-- Modal-Card Body Start -->
		<section class="modal-card-body">
			<b-input v-if="controlEditorState === 'edit'" v-model="tips" type="textarea" rows="10"
				:placeholder="$t('Something to remember eg. password')" />
			<div v-else class="content tips-preview" v-dompurify-html:markdown="renderMarkdown(tips || $t('Something to remember eg. password'))" />
			<div v-if="name" class="is-flex is-flex-direction-row-reverse mt-2">
				<b-icon class="is-clickable"
					:class="{ 'has-text-grey-800': !isEditing, 'has-text-green-default': isDifferentiation, 'has-text-grey-400': !isDifferentiation && isEditing }"
					:icon="icon" pack="casa" @click="toggle"></b-icon>
			</div>
		</section>
		<!-- Modal-Card Body End -->

		<!-- Modal-Card Footer Start-->
		<footer v-if="!name" class="modal-card-foot is-flex is-align-items-center">
			<div class="is-flex-grow-1"></div>
			<div class="is-flex is-flex-direction-row-reverse">
				<b-button rounded size="is-small" type="is-primary" @click="$emit('submit') && $emit('close')">{{ $t('Next Steps') }}
				</b-button>
			</div>
		</footer>
		<!-- Modal-Card Footer End-->
	</div>
</template>

<script>
import YAML from "yaml";
import merge from "lodash/merge";
import { renderMarkdown } from '@/utils/markdown';
import { ice_i18n } from "@/mixins/base/common-i18n";

export default {
	emits: ['close', 'submit'],
	name: "TipEditorModal",
	data() {
		return {
			isEditing: false,
			tips: '',
			tempTips: '',
			controlEditorState: 'preview',
			icon: 'edit-outline'
		}
	},
	props: {
		composeData: {
			type: Object,
			required: true
		},
		name: {
			type: String,
			// required: true
		}
	},
	computed: {
		isDifferentiation() {
			return this.tempTips !== this.tips
		},
	},
	watch: {
		isEditing(val) {
			if (val) {
				// editor is editable
				this.controlEditorState = 'edit'
				this.icon = 'check-outline'
			} else {
				// editor is not editable
				this.controlEditorState = 'preview'
				this.icon = 'edit-outline'
			}
			return this.isEditing
		},
		composeData: {
			handler() {
				//Get tips in compose.
				let getValueByPath = this.composeData['x-casaos']
				if (getValueByPath?.['tips']?.['custom'] || getValueByPath?.['tips']?.['before_install']) {
					this.tips = getValueByPath['tips']['custom'] || ice_i18n(getValueByPath['tips']['before_install'])
				} else {
					this.tips = '';
				}
				// init tempTips
				this.tempTips = this.tips;
			},
			immediate: true
		}
	},
	mounted() {
	},
	methods: {
		renderMarkdown,
		/*
		* 1、进入编辑状态
		* 2、保存
		* */
		toggle() {
			this.isEditing = !this.isEditing
			console.log('isDifferentiaation', this.isDifferentiation)
			if (this.isDifferentiation) {
				this.save();
			}
		},

		save() {
			// 更新
			// TODO 因为异步，不清楚是否保存成功
			this.tempTips = this.tips
			let realComposeData = this.getCompleteComposeData()
			this.$openAPI.appManagement.compose.applyComposeAppSettings(this.name, YAML.stringify(realComposeData)).then(res => {
				if (res.status === 200) {
					this.$buefy.toast.open({
						message: res.data.message,
						type: 'is-success',
						position: 'is-top',
						duration: 5000
					})
				}
			}).catch(e => {
				console.log('Error in saving tips:', e)
				this.$buefy.toast.open({
					message: e.response.data.data,
					type: 'is-danger',
					position: 'is-top',
					duration: 5000
				})
			})
		},
		getCompleteComposeData() {
			/*let lines = this.tips.split('\n');
			let body = [];

			lines.forEach(line => {
				let splitArray = line.split(':');
				let value = splitArray.length > 1 ? splitArray[0] : 'user input';
				let content = splitArray.length > 1 ? splitArray[1] : splitArray[0];
				body.push({value, content: {default: content}});
			});*/

			let result = merge(this.composeData, {
				'x-casaos': {
					tips: {
						custom: this.tips
					}
				}
			})
			return result
		}
	},
}
</script>

<style lang="scss" scoped>
.modal-card {
	/* v0.4.3 */
	width: 26.5rem;

	.modal-card-head {
		padding-top: 1.25rem;
		border-bottom: 1px solid hsla(208, 16%, 94%, 1) !important;

		.close {
			height: 2rem;
			width: 2rem;
			border-radius: 0.375rem;
		}
	}

	.modal-card-body {
		padding: 1.5rem;

		.tips-preview,
		::v-deep textarea {
			max-height: 20.25rem;
			min-height: 5.25rem;
			font-size: 0.875rem;
		}

		.tips-preview {
			overflow: auto;
			padding: 0.75rem 1rem;
			border: 1px solid hsla(208, 16%, 94%, 1);
			border-radius: 0.375rem;
		}
	}
}
</style>