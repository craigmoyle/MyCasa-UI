import { createApp } from 'vue'
import App from '@/App.vue'
import router from '@/router'
import store from '@/store'
import i18n, { tolerateNonStrings } from '@/plugins/i18n'
import api from '@/service/api.js'
import openAPI from '@/service/index.js'
import Buefy from 'buefy'
import safePopups from './plugins/safePopups'
import messageBus from '@/events/index.js'
import messageBusSocket from '@/service/messageBusSocket.js'
import { createSocketsMixin, mergeSockets } from '@/plugins/sockets.js'
import { createEmitter } from '@/utils/emitter.js'
import { asset } from '@/utils/asset.js'
import sanitizedHtml from '@/directives/sanitizedHtml.js'
import animate from '@/directives/animate.js'
import pageFullscreen from '@/directives/pageFullscreen.js'
import keyClick from '@/directives/keyClick.js'

// Import Styles
import '@/assets/scss/app.scss'

const protocol = document.location.protocol
const wsProtocol = protocol === 'https:' ? 'wss:' : 'ws:'
const devIp = import.meta.env.VITE_DEV_IP
const devPort = import.meta.env.VITE_DEV_PORT
const isDev = import.meta.env.DEV
const baseIp = isDev ? `${devIp}` : `${document.location.hostname}`
const baseURL = isDev ? `${devIp}:${devPort}` : `${document.location.host}`

const app = createApp(App)

// Merge `sockets` from mixins and components the way methods merge.
app.config.optionMergeStrategies.sockets = mergeSockets
app.mixin(createSocketsMixin(messageBusSocket.socket))
// Already logged in on page load: connect now (login/refresh connect later).
messageBusSocket.connect()

app.directive('animate-css', animate)
app.directive('page-fullscreen', pageFullscreen)
app.directive('dompurify-html', sanitizedHtml)
app.directive('key-click', keyClick)

Object.assign(app.config.globalProperties, {
	$api: api,
	$openAPI: openAPI,
	$asset: asset,
	$baseIp: baseIp,
	$baseURL: baseURL,
	$protocol: protocol,
	$wsProtocol: wsProtocol,
	$EventBus: createEmitter(),
	$messageBus: messageBus,
})

// Buefy last: its pop-ups copy the app's globals, directives and mixins.
app.use(router).use(store).use(i18n)
tolerateNonStrings(app)
app.use(Buefy)
// A drop-down's wrapper is not a Tab stop of its own: the button or field inside each trigger is.
app.component('BDropdown').props.triggerTabindex.default = -1
app.use(safePopups)

// An update replaces the hashed chunk files under a page that is still open, so a lazy screen fails to load:
// load the new build instead of staying on the old one. The timestamp stops a reload loop.
window.addEventListener('vite:preloadError', (event) => {
	if (Date.now() - (sessionStorage.getItem('chunk_reload') || 0) > 10000) {
		event.preventDefault()
		sessionStorage.setItem('chunk_reload', Date.now())
		window.location.reload()
	}
})

app.mount('#root')
