
<template>
	<b-input v-model="path" :placeholder="placeholder" expanded icon-right="image-filter-center-focus-strong"
		icon-right-clickable @update:model-value="handleInput" @icon-right-click="selectFile"></b-input>
</template>

<script>
import FilePanel from '../fileList/FilePanel.vue'

const DATA_PATH = "/"
const DEV_PATH = "/dev"
export default {
	emits: ['update:vdata'],
	name: "iconInput",
	props: {
		vdata: String,
		type: String,
		placeholder: String
	},
	data() {
		return {
			path: this.vdata
		}
	},

	computed: {

		initPath() {
			if (this.type == "device") {
				return (this.path == "") ? DEV_PATH : this.path
			} else {
				return (this.path == "") ? DATA_PATH : this.path
			}
		},
		rootPath() {
			if (this.type == "device") {
				return DEV_PATH
			} else {
				return DATA_PATH
			}
		}
	},
	watch: {
		vdata(val) {
			this.path = val
		}
	},
	methods: {
		handleInput() {
			this.$emit('update:vdata', this.path)
			this.$emit('update:vdata', this.path)
		},
		selectFile() {
			this.showFileModal();
		},
		showFileModal() {
			this.$buefy.modal.open({
				component: FilePanel,
				hasModalCard: true,
				customClass: 'file-sel-modal',
				trapFocus: true,
				canCancel: [],
				scroll: "keep",
				animation: "zoom-in",
				events: {
					'updatePath': (e) => {
						this.path = e
						this.$emit('update:vdata', this.path)
						this.$emit('update:vdata', this.path)
					}
				},
				props: {
					initPath: this.initPath,
					rootPath: this.rootPath
				}
			})
		}
	},
}
</script>

<style></style>