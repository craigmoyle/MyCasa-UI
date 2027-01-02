// The "Check then update" action and its wording, shared by the app card menu and the updates list.
export default {
	methods: {
		updateLineText(line) {
			return line.kind === 'tag'
				? this.$t('{image}: newer version tag {latest} exists (running {current})', line)
				: this.$t('{image}: {current} → {latest}', line)
		},
		// Resolves true when the backend accepted the request; the update itself reports over the message bus.
		checkThenUpdate(name) {
			return this.$openAPI.appManagement.compose.updateComposeApp(name).then((resp) => {
				// 200:
				if (resp.status === 200) {
					// messageBus :: apps_checkThenUpdate
					this.$messageBus('apps_checkupdate', name.toString())
					this.$buefy.toast.open({
						// value is `In the process of asynchronous updating.` or `compose app `app Name` is up to date`
						message: resp.data.message,
						type: 'is-success',
					})
				} else {
					this.$buefy.toast.open({
						message: this.$t(`No updates are currently available for the application.`),
						type: 'is-success',
					})
				}
				return true
			}).catch(() => {
				this.$buefy.toast.open({
					message: this.$t(`Unable to update at the moment!`),
					type: 'is-danger',
				})
				return false
			})
		},
	},
}
