<!--
 * @Author: Jerryk jerry@icewhale.org
 * @Date: 2022-08-03 14:10:43
 * @LastEditors: Jerryk jerry@icewhale.org
 * @LastEditTime: 2023-03-17 16:47:56
 * @FilePath: /CasaOS-UI/src/components/filebrowser/components/MountActionButton.vue
 * @Description: 
 * 
 * Copyright (c) 2022 by IceWhale, All Rights Reserved. 
-->
<template>
	<div class="action-btn">
		<b-dropdown id="location-drop" ref="dropDown" animation="fade1" append-to-body aria-role="list"
					class="file-dropdown"
					close-on-click position="is-bottom-left" @active-change="menuFocus($refs.dropDown, $event)">
			<template #trigger>
				<p v-key-click class=" is-clickable" :aria-label="$t('Add')">
					<b-icon custom-size="mdi-18px" icon="plus"></b-icon>
				</p>
			</template>
			<b-dropdown-item aria-role="menuitem" @click="showDiskManagement">
				<div class="is-flex is-align-items-center">
					<div class="img-container mr-1"></div>
					{{ $t('New Local Storage') }}
				</div>

			</b-dropdown-item>
			<b-dropdown-item aria-role="menuitem" @click="showNewNetworkStorage">
				<div class="is-flex is-align-items-center">
					<div class="img-container mr-1"></div>
					{{ $t('Connect Network Storage') }}
				</div>

			</b-dropdown-item>
		</b-dropdown>
	</div>
</template>

<script>
import StorageManagerPanel from '@/components/Storage/StorageManagerPanel.vue'
import NewNetworkStorage   from '@/components/filebrowser/modals/NewNetworkStorage.vue'
import { menuFocus } from '@/directives/keyClick'

export default {
	methods: {
		menuFocus,
		// Show Disk Management Panel
		showDiskManagement() {
			this.$buefy.modal.open({
				component: StorageManagerPanel,
				hasModalCard: true,
				customClass: 'storage-modal',
				trapFocus: true,
				canCancel: [],
				scroll: "keep",
				animation: "zoom-in",
			})
		},

		// Show New Network Storage Panel
		showNewNetworkStorage() {
			this.$buefy.modal.open({
				component: NewNetworkStorage,
				hasModalCard: true,
				customClass: 'network-storage-modal',
				trapFocus: true,
				canCancel: [],
				scroll: "keep",
				animation: "zoom-in",
			})
		},
	},
}
</script>

<style lang="scss">
.img-container {
	width: 16px;
	height: 16px;
}
</style>