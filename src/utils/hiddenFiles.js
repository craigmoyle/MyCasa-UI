// "Show hidden files" in the Files app. The API always returns dotfiles; the browser decides what to show.
export const SHOW_HIDDEN_KEY = 'casa_files_show_hidden'

export const filterHidden = (items, showHidden) => (showHidden ? items : items.filter((i) => !i.name.startsWith('.')))

// storage can throw (blocked cookies, private mode): the toggle then just does not persist.
export const loadShowHidden = (storage) => {
	try {
		return storage.getItem(SHOW_HIDDEN_KEY) === 'true'
	} catch (e) {
		return false
	}
}

export const saveShowHidden = (storage, value) => {
	try {
		storage.setItem(SHOW_HIDDEN_KEY, value ? 'true' : 'false')
	} catch (e) {
		// ignore
	}
}
