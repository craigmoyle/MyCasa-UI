import {api} from './service.js'

// Not in the generated AppManagement client; same axios instance (Authorization header, 401 refresh).
const PREFIX = '/v2/app_management/compose/updates'

export default {
	// GET -> {data: {message, data: {enabled, checking, update_count, apps: [...]}}}
	getUpdates() {
		return api.get(PREFIX)
	},
	// POST; appId (optional) re-checks a single app. Backend answers 202.
	check(appId) {
		return api.post(`${PREFIX}/check`, appId ? {app_id: appId} : undefined)
	},
}
