/*
 * @Author: Jerryk jerry@icewhale.org
 * @Date: 2022-07-12 22:25:15
 * @LastEditors: zhanghengxin ezreal.ice@icloud.com
 * @LastEditTime: 2022-09-28 00:57:10
 * @FilePath: /CasaOS-UI/src/service/container.js
 * @Description:
 *
 * Copyright (c) 2022 by IceWhale, All Rights Reserved.
 */
import {api} from "./service.js";

const PREFIX = "/container"

const container = {
	// get container networks
	getNetworks() {
		return api.get(`${PREFIX}/networks`);
	},

	// get container info
	getInfo(id) {
		return api.get(`${PREFIX}/${id}`);
	},

	// get my app hardware usage info
	getHardwareUsage() {
		return api.get(`${PREFIX}/usage`);
	},

	// update contianer
	update(id, data) {
		return api.put(`${PREFIX}/${id}`, data);
	},

	// update container state
	updateState(id, state) {
		return api.put(`${PREFIX}/${id}/state`, {
			state: state
		});
	},

	// uninstall  container
	uninstall(id, data) {
		return api.delete(`${PREFIX}/${id}`, data);
	},

	// export container as compose file
	exportAsCompose(id) {
		return api.get(`${PREFIX}/${id}/compose`);
	},

	// rebuild app
	archive(id) {
		return api.put(`${PREFIX}/archive/${id}`);
	}
}

export default container;
