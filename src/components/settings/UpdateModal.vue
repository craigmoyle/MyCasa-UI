<template>
	<div class="modal-card">
		<!-- Modal-Card Header Start -->
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{ $t('Update') }}</h3>
			</div>
			<b-icon class="close-button" icon="close-outline" pack="casa" @click="$emit('close');" />
		</header>
		<!-- Modal-Card Header End -->
		<!-- Modal-Card Body Start -->
		<section class="modal-card-body ">
			<div class="node-card fixed-height">
				<div v-if="!isUpdating" class="update-info-container  is-size-14px" v-dompurify-html="markdownToHtml"></div>
				<div v-else class="update-info-container  is-size-14px" v-dompurify-html="updateMarkdownHtml"></div>
			</div>
		</section>
		<!-- Modal-Card Body End -->
		<!-- Modal-Card Footer Start-->
		<footer class="modal-card-foot is-flex is-align-items-center">
			<div class="is-flex-grow-1 is-size-7 mr-3 update-status">
				<span role="status">{{ statusText }}</span>
				<span v-if="phase === 'running' || phase === 'restarting'" aria-hidden="true">&nbsp;({{ elapsedText }})</span>
			</div>
			<div>
				<b-button v-if="phase === 'timeout'" :label="$t('Reload')" rounded type="is-primary" @click="reload"/>
				<b-button v-else :label="$t('Upgrade Now')" :loading="isUpdating" expaned rounded type="is-primary"
						  @click="updateSystem"/>
			</div>
		</footer>
		<!-- Modal-Card Footer End -->
	</div>
</template>

<script>
import {marked} from 'marked'
import {formatElapsed, monitorUpdate} from '@/utils/updateMonitor.js'

const STATUS = {
	running: 'Updating...',
	restarting: 'The system is restarting, this takes about 2-3 minutes. Do not close this window.',
	success: 'Update finished. Please sign in again.',
	restarted: 'Update finished. Please sign in again.',
	timeout: 'The update is taking longer than expected. The system may still be restarting: reload this page in a minute.',
}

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
			isUpdating: false,
			phase: '',
			elapsed: 0,
			updateLogs: ``
		};
	},
	computed: {
		markdownToHtml() {
			return marked.parse(this.changeLog);
		},
		updateMarkdownHtml() {

			return marked.parse(this.updateLogs);
		},
		statusText() {
			return STATUS[this.phase] ? this.$t(STATUS[this.phase]) : ''
		},
		elapsedText() {
			return formatElapsed(this.elapsed)
		},
	},
	beforeUnmount() {
		this.stopMonitor?.()
		// Closed after the update finished: the sessions are dead, do not stay on the dashboard.
		if (this.reloadTimer) {
			clearTimeout(this.reloadTimer)
			this.reload()
		}
	},
	methods: {
		/**
		 * @description: Update System Version and follow it until it has an outcome
		 * @return {*} void
		 */
		async updateSystem() {
			this.isUpdating = true;
			this.phase = 'running';
			this.elapsed = 0;
			this.updateLogs = '';
			try {
				const res = await this.$api.sys.updateCasaOS();
				if (res.data.message === 'Already up to date') return this.updateStopped(res.data.message, 'is-info')
			} catch (error) {
				// 409: an update is already running (dialog closed and opened again): follow that one.
				if (error.response?.status !== 409) return this.updateStopped(error.response?.data?.message)
			}
			if (this._isDestroyed) return
			this.stopMonitor = monitorUpdate({onState: this.onUpdateState})
		},
		onUpdateState(state, seen) {
			this.phase = state.phase
			this.elapsed = Date.now() - state.startedAt
			if (seen.log) this.updateLogs = seen.log
			if (state.phase === 'failed') this.updateStopped()
			else if (state.phase === 'success' || state.phase === 'restarted') this.finishUpdate()
		},
		updateStopped(message, type = 'is-danger') {
			this.$buefy.toast.open({
				message: message || this.$t(`There seems to be a problem with the upgrade process, please try again!`),
				type,
				duration: 5000,
			})
			this.isUpdating = false
			this.phase = ''
		},
		// A full page load, not a router push: the update replaced the hashed chunk files of this page.
		finishUpdate() {
			localStorage.setItem('is_update', 'true')
			sessionStorage.setItem('update_finished', 'true')
			// What the /logout route removes; without a token the reload opens the login page.
			for (const key of ['access_token', 'refresh_token', 'wallpaper', 'user']) localStorage.removeItem(key)
			this.reloadTimer = setTimeout(this.reload, 3000)
		},
		reload() {
			location.reload()
		},
	},
}
</script>

<style lang="scss">
.fixed-height {
	max-height: 20rem;
	overflow-y: auto;
}

.update-info-container {
	line-height: 1.5rem;
	border-radius: 4px;
	overflow: hidden;
	min-height: 20rem;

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
