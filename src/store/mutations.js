import { WALLPAPERS } from '@/utils/wallpapers'
const mutations = {
  // User and tokens
  SET_ACCESS_TOKEN(state, token) {
    state.access_token = token
  },

  SET_REFRESH_TOKEN(state, token) {
    state.refresh_token = token
  },

  SET_USER(state, user) {
    state.user = user
  },

  SET_INIT_KEY(state, key) {
    state.initKey = key
  },

  SET_NEED_INITIALIZATION(state, need) {
    state.needInitialization = need
  },

  SET_SIDEBAR_CLOSE(state) {
    state.sidebarOpen = false
  },

  TOOGLE_SIDEBAR_STATE(state) {
    state.sidebarOpen = !state.sidebarOpen
  },

  SET_WALLPAPER(state, wallpaper) {
    localStorage.setItem('wallpaper', wallpaper.path)
    state.wallpaperObject = wallpaper
  },

  SET_DEFAULT_WALLPAPER(state) {
    state.wallpaperObject = {
      path: WALLPAPERS[0],
      from: 'Built-in', // Built-in, Upload, Files
    }
  },

  SET_IS_MOBILE(state, val) {
    state.isMobile = val
  },



  SET_HARDWARE_INFO(state, val) {
    state.hardwareInfo = val
  },

  SET_CURRENT_PATH(state, val) {
    state.currentPath = val
  },

  SET_IS_VIEW_GRID(state, val) {
    state.isViewGird = val
  },

  SET_OPERATE_OBJECT(state, val) {
    state.operateObject = val
  },

  SET_NETWORK_STORAGE(state, val) {
    localStorage.setItem('networkStorage', JSON.stringify(val))
    state.networkStorage = val
  },

  // shortcut data mutations
  SET_SHORTCUT_DATA(state, val) {
    state.shortcutData = val
  },
  SET_ACCESS_ID(state, val) {
    state.access_id = val
  },

}
export default mutations
