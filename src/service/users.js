import { api } from "./service.js";

const PREFIX = "/users"
const PREFIX2 = "/v2/users"

const users = {
	// get user status [OK]
	getUserStatus() {
		return api.get(`${PREFIX}/status`);
	},


	// get user current info [OK]
	getUserInfo() {
		return api.get(`${PREFIX}/current`);
	},
	// set user current info [OK]
	setUserInfo(data) {
		return api.put(`${PREFIX}/current`, data);
	},
	// change user password [OK]
	changePassword(data) {
		return api.put(`${PREFIX}/current/password`, data);
	},

	getLinkAppDetail() {
		return api.get(`${PREFIX}/current/custom/link`);
	},

	saveLinkAppDetail(data) {
		return api.post(`${PREFIX}/current/custom/link`, data);
	},

	// create or update user image from upload
	setUserImage(key, data) {
		return api.put(`${PREFIX}/current/image/${key}`, data);
	},

	// get custom storage [OK]
	// free store GET
	getCustomStorage(key) {
		return api.get(`${PREFIX}/current/custom/${key}`);
	},

	// set or update custom storage  [OK]
	// free store POST
	setCustomStorage(key, data) {
		return api.post(`${PREFIX}/current/custom/${key}`, data);
	},

	// register [OK]
	register(username, password, key) {
		return api.post(`${PREFIX}/register`, {
			username: username,
			password: password,
			key: key
		});
	},

	// login [OK]
	login(username, password) {
		return api.post(`${PREFIX}/login`, {
			username: username,
			password: password
		});
	},

	// get shutcut [OK]
	getShutcutDetail() {
		return api.get(`${PREFIX}/current/custom/shortcut`);
	},

	// save shutcut [OK]
	saveShutcutDetail(data) {
		return api.post(`${PREFIX}/current/custom/shortcut`, data);
	},

	// get user letter [OK]
	getLetter() {
		return api.get(`${PREFIX2}/events`);
	},

	// delete letter [OK]
	delLetter(uuid) {
		return api.delete(`${PREFIX2}/event/${uuid}`);
	},

	// save user avatar 
	saveAvatar(data) {
		return api.put(`${PREFIX}/avatar`, data);
	},

}

export default users;
