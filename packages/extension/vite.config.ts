import { crx } from '@crxjs/vite-plugin'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'
import { transformerDirectives, transformerVariantGroup } from 'unocss'
import UnoCSS from 'unocss/vite'
import { defineConfig } from 'vite'
import { manifest } from './src/manifest'

export default defineConfig(() => {
	return {
		resolve: {
			alias: {
				'@': resolve(__dirname, './src'),
			},
		},
		plugins: [
			UnoCSS({
				transformers: [transformerDirectives(), transformerVariantGroup()],
			}),
			react(),
			crx({ manifest: manifest as unknown }),
		],
		css: {
			preprocessorOptions: {
				scss: {
					api: 'modern',
				},
			},
		},
		build: {
			outDir: 'dist',
			rollupOptions: {},
		},
	}
})
