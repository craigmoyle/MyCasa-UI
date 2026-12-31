export function saveFile(blob, filename) {
	const link = document.createElement('a')
	link.href = URL.createObjectURL(blob)
	link.download = filename
	document.body.appendChild(link)
	link.click()
	link.remove()
	// Safari reads the blob after the click returns.
	setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
