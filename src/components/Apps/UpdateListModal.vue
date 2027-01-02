<script>
import { updateLines } from '@/store/imageUpdates'
import { ice_i18n } from '@/mixins/base/common-i18n'
import business_CheckThenUpdate from '@/mixins/app/Business_CheckThenUpdate'

export default {
	emits: ['close'],
	name: 'UpdateListModal',
	mixins: [business_CheckThenUpdate],
	props: {
		// the home app cards, for their titles
		apps: { type: Array, default: () => [] },
	},
	data() {
		return { pending: {} } // app_id -> 'asking' | 'started'
	},
	computed: {
		rows() {
			return this.$store.getters['imageUpdates/apps'].filter((a) => a.update_available).map((a) => {
				const card = this.apps.find((c) => c.name === a.app_id)
				return { id: a.app_id, title: (card && ice_i18n(card.title)) || a.app_id, lines: updateLines(a) }
			})
		},
	},
	methods: {
		pinned(row) {
			return row.lines.some((l) => l.kind === 'tag')
		},
		// every newer version is a different pinned tag: the update button would change nothing
		onlyPinned(row) {
			return row.lines.every((l) => l.kind === 'tag')
		},
		async update(row) {
			this.pending[row.id] = 'asking'
			const accepted = await this.checkThenUpdate(row.id)
			if (accepted) this.pending[row.id] = 'started'
			else delete this.pending[row.id]
		},
	},
	sockets: {
		'app:update-end'(data) {
			delete this.pending[data.Properties['app:name']]
		},
		'app:update-error'(data) {
			delete this.pending[data.Properties['app:name']]
		},
	},
}
</script>

<template>
	<div class="modal-card update-list">
		<header class="modal-card-head">
			<div class="is-flex-grow-1">
				<h3 class="title is-header">{{ $t('Updates') }}</h3>
			</div>
			<b-icon v-key-click class="close-button" icon="close-outline" pack="casa" :aria-label="$t('Close')" @click="$emit('close')" />
		</header>
		<section class="modal-card-body">
			<p v-if="!rows.length">{{ $t('All apps are up to date.') }}</p>
			<ul>
				<li v-for="row in rows" :key="row.id" class="is-flex is-align-items-center py-2">
					<div class="is-flex-grow-1 mr-3 versions">
						<p class="has-text-weight-medium">{{ row.title }}</p>
						<p v-for="line in row.lines" :key="line.service" class="is-size-7">{{ updateLineText(line) }}</p>
						<p v-if="pinned(row)" class="is-size-7">{{ $t('Pinned version tags are not changed by the update button.') }}<span v-if="onlyPinned(row)"> {{ $t("To update, change the tag in the app's settings.") }}</span></p>
					</div>
					<b-button
						v-if="!onlyPinned(row)"
						class="is-flex-shrink-0" rounded size="is-small" type="is-primary"
						:aria-label="`${$t('Update')} ${row.title}`"
						:label="pending[row.id] === 'started' ? $t('Update started') : $t('Update')"
						:loading="pending[row.id] === 'asking'" :disabled="!!pending[row.id]"
						@click="update(row)"
					/>
				</li>
			</ul>
		</section>
	</div>
</template>

<style lang="scss" scoped>
li + li {
	border-top: 1px solid hsla(208, 16%, 91%, 1);
}

// image names and digests have no spaces to break at
.versions {
	min-width: 0;
	overflow-wrap: anywhere;
}
</style>
