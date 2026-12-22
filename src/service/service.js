import axios from 'axios'
import router from '@/router'
import store from '@/store'
import messageBusSocket from '@/service/messageBusSocket.js'
import {updateSession} from '@/utils/updateMonitor.js'
// import { ToastProgrammatic as Toast } from 'buefy'


const axiosBaseURL = ``

//Create a axios instance, And set timeout to 30s
const instance = axios.create({
	baseURL: axiosBaseURL,
	timeout: 60000,
	headers: {
		"Content-Type": "application/json",
	},
	withCredentials: false,
});

const getLangFromBrowser = () => {
	let lang = navigator.language || navigator.userLanguage;
	lang = lang.toLowerCase().replace("-", "_");
	return lang
}

const getInitLang = () => {
	const lang = localStorage.getItem('lang') || getLangFromBrowser()
	return lang
}


// Interception before request initiation
instance.interceptors.request.use(
	(config) => {
		config.headers.common["Language"] = getInitLang()
		const token = localStorage.getItem("access_token")
		const rtoken = localStorage.getItem("refresh_token")
		if (token) {
			config.headers.Authorization = token
			store.commit("SET_ACCESS_TOKEN", token);
			store.commit("SET_REFRESH_TOKEN", rtoken);
		}
		return config;
	}, (error) => {
		// Do something with request error
		return Promise.reject(error)
	}
)

// Response interception

let isRefreshing = false
let requests = []

function logout() {
	store.commit("SET_ACCESS_TOKEN", "");
	store.commit("SET_REFRESH_TOKEN", "");
	router.replace({ //Jump to the logout page
		path: '/logout'
	})
}

instance.interceptors.response.use(
	(response) => {
		return response;
	},
	async (error) => {
		const originalConfig = error?.config;
		const refresh_token = localStorage.getItem("refresh_token")
		// The refresh request itself is never queued: it would wait for itself and isRefreshing would stick.
		const passThrough = ["/users/register", "/v1/users/refresh"].includes(originalConfig.url) || updateSession.active
		if (!passThrough && error?.response?.status === 401) {
			// Access Token was expired
			const retried = new Promise((resolve, reject) => {
				requests.push((token) => {
					if (!token) return reject(error)
					originalConfig.headers = {}
					originalConfig.headers.Authorization = token
					resolve(instance(originalConfig))
				})
			})
			if (!isRefreshing) {
				isRefreshing = true

				instance.post("/v1/users/refresh", {
					refresh_token: refresh_token,
				}).then(tokenRes => {
					if (tokenRes.data.success == 200) {
						localStorage.setItem("access_token", tokenRes.data.data.access_token);
						localStorage.setItem("refresh_token", tokenRes.data.data.refresh_token);
						messageBusSocket.connect()
						localStorage.setItem("expires_at", tokenRes.data.data.expires_at);

						store.commit("SET_ACCESS_TOKEN", tokenRes.data.data.access_token);
						store.commit("SET_REFRESH_TOKEN", tokenRes.data.data.refresh_token);
						instance.defaults.headers.Authorization = tokenRes.data.data.access_token
						return tokenRes.data.data.access_token
					}
					logout()
				}).catch(error => {
					logout()
					console.log(error);
				}).then(token => {
					isRefreshing = false
					requests.forEach(cb => cb(token))
					requests = []
				})

			}
			return retried
		}
		return Promise.reject(error)

	}
)

const testVisionNum = (prefix) => {
	// default version number is /v1
	if (/^http/.test(prefix) || /^\/v[2-9]/.test(prefix)) {
		return prefix
	} else {
		return `/v1${prefix}`
	}
}

const CancelToken = axios.CancelToken;
// Wrapping of axios by request type
const api = {

	get(url, data, _this) {
		url = testVisionNum(url)
		if (_this) {
			return instance.get(url, {
				params: data,
				cancelToken: new CancelToken(function executor(c) {
					_this.cancelRequest = c
				})
			})
		} else {
			return instance.get(url, {
				params: data
			})
		}

	},
	post(url, data, config) {
		url = testVisionNum(url)
		return instance.post(url, data, config)
	},
	put(url, data) {
		url = testVisionNum(url)
		return instance.put(url, data)
	},
	delete(url, data) {
		url = testVisionNum(url)
		return instance.delete(url, { data: data })
	},
	patch(url, data) {
		url = testVisionNum(url)
		return instance.patch(url, data)
	},
}
export { api, instance }
