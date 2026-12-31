import Vue from 'vue'
import App from '@/App.vue'
import router from '@/router'
import store from '@/store'
import i18n from '@/plugins/i18n'
import api from '@/service/api.js'
import openAPI from '@/service/index.js'
import Buefy from 'buefy'
import messageBus from '@/events/index.js'
import messageBusSocket from '@/service/messageBusSocket.js'
import { createSocketsMixin } from '@/plugins/sockets.js'
import { createEmitter } from '@/utils/emitter.js'
import { asset } from '@/utils/asset.js'
import sanitizedHtml from '@/directives/sanitizedHtml.js'
import animate from '@/directives/animate.js'
import pageFullscreen from '@/directives/pageFullscreen.js'


// Import Styles
import '@/assets/scss/app.scss'

const isDev = import.meta.env.DEV;
const protocol = document.location.protocol
const wsProtocol = protocol === 'https:' ? 'wss:' : 'ws:'
const devIp = import.meta.env.VITE_DEV_IP
const devPort = import.meta.env.VITE_DEV_PORT
const localhost = document.location.host
const localhostName = document.location.hostname
const baseIp = isDev ? `${devIp}` : `${localhostName}`
const baseURL = isDev ? `${devIp}:${devPort}` : `${localhost}`
const wsURL = `${wsProtocol}//${baseURL}`

Vue.use(Buefy)
Vue.directive('animate-css', animate)
Vue.directive('page-fullscreen', pageFullscreen)
// Merge `sockets` from mixins and components the way methods merge.
Vue.config.optionMergeStrategies.sockets = Vue.config.optionMergeStrategies.methods
Vue.mixin(createSocketsMixin(messageBusSocket.socket))
// Already logged in on page load: connect now (login/refresh connect later).
messageBusSocket.connect();
Vue.directive('dompurify-html', sanitizedHtml)

Vue.config.productionTip = false
Vue.prototype.$asset = asset;
Vue.prototype.$api = api;
Vue.prototype.$openAPI = openAPI;
Vue.prototype.$baseIp = baseIp;
Vue.prototype.$baseURL = baseURL;
Vue.prototype.$protocol = protocol;
Vue.prototype.$wsProtocol = wsProtocol;


// Create an EventBus
Vue.prototype.$EventBus = createEmitter();
Vue.prototype.$messageBus = messageBus;

new Vue({
	router,
	i18n,
	store,
	render: h => h(App)
}).$mount('#app')





