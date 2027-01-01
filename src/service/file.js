import {api} from "./service.js";

const PREFIX = "/file"

const file = {

	// download single file
	download(path) {
		return api.get(`${PREFIX}`, {
			path: path,
			timestamp: Date.now()
		});
	},

	// create file
	create(path) {
		return api.post(`${PREFIX}`, {
			path: path
		});
	},

	// rename file
	rename(old_path, new_path) {
		return api.put(`${PREFIX}/name`, {
			old_path: old_path,
			new_path: new_path
		});
	},

	// update file
	update(path, content) {
		return api.put(`${PREFIX}`, {
			path: path,
			content: content
		});
	},

}

export default file;