import fs from 'node:fs'
import path from 'node:path'
import { defineConfig } from 'tsup'

function cleanEmptyDirs(dir: string, isRoot = true) {
	if (!fs.existsSync(dir)) return
	const files = fs.readdirSync(dir)
	if (files.length > 0) {
		files.forEach((file) => {
			const fullPath = path.join(dir, file)
			if (fs.statSync(fullPath).isDirectory()) {
				cleanEmptyDirs(fullPath, false)
			}
		})
	}
	if (fs.readdirSync(dir).length === 0 && !isRoot) {
		fs.rmdirSync(dir)
	}
}

export default defineConfig({
	entry: {
		index: 'src/index.ts',
		'sidecar-bin': 'src/sidecar-bin.ts',
	},
	format: ['esm'],
	dts: false,
	splitting: false,
	sourcemap: false,
	clean: true,
	shims: true,
	minify: false,
	bundle: true,
	noExternal: [/^@\//],
	async onSuccess() {
		try {
			cleanEmptyDirs('dist')
		} catch (err) {
			console.log(err, 'cleanEmptyDirs error')
		}
	},
})
