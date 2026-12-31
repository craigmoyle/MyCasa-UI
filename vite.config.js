import { fileURLToPath } from 'node:url'
import vue from '@vitejs/plugin-vue'
import { defineConfig, loadEnv } from 'vite'

const path = (p) => fileURLToPath(new URL(p, import.meta.url))

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, path('.'))
	const device = `http://${env.VITE_DEV_IP}:${env.VITE_DEV_PORT}`
	const proxy = { target: device, changeOrigin: true, ws: true }
	return {
		plugins: [vue()],
		resolve: {
			// `~pkg` is how the stylesheets import packages.
			alias: [{ find: '@', replacement: path('./src') }, { find: /^~/, replacement: '' }],
			extensions: ['.mjs', '.js', '.json', '.vue'],
		},
		css: {
			preprocessorOptions: {
				scss: {
					api: 'modern-compiler',
					loadPaths: [path('./node_modules'), path('./src/assets')],
					additionalData: '@import "@/assets/scss/common/_variables.scss";\n@import "@/assets/scss/common/_color.scss";\n',
					// Bulma 0.9 is written in the old Sass dialect; these stay quiet until the move to Bulma 1.
					quietDeps: true,
					silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'slash-div', 'if-function'],
				},
			},
		},
		server: { port: 8080, open: true, proxy: { '/v1': proxy, '/v2': proxy, '/v3': proxy } },
		build: {
			outDir: 'build/sysroot/var/lib/casaos/www',
			emptyOutDir: true,
			// Safari 14 and the matching releases of other browsers.
			target: ['safari14', 'chrome87', 'firefox78', 'edge88'],
			assetsInlineLimit: 0,
			chunkSizeWarningLimit: 4000,
			rollupOptions: {
				input: path('./index.html'),
				output: {
					// The update test finds the bundle as /app.<hex>.js.
					hashCharacters: 'hex',
					entryFileNames: 'app.[hash].js',
					chunkFileNames: '[name].[hash].js',
					assetFileNames: (file) => (/\.css$/.test(file.name) ? 'css/[name].[hash][extname]' : /\.(woff2?|ttf|eot)$/.test(file.name) ? 'fonts/[name].[hash][extname]' : 'img/[name].[hash][extname]'),
				},
			},
		},
		test: {},
	}
})
