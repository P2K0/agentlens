#!/usr/bin/env node

import { FastMCP } from 'fastmcp'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { startSidecar } from './services/sidecar.js'
import { getAllStoredUrls } from './services/storage.js'
import * as tools from './tools/index.js'
import * as prompts from './prompts/index.js'
import { logger } from './utils/logger.js'

const __dirname = dirname(fileURLToPath(import.meta.url))
const pkgFn = join(__dirname, '../package.json')
const pkg = JSON.parse(readFileSync(pkgFn, 'utf-8'))

const mcp = new FastMCP({
	name: 'AgentLens',
	version: pkg.version,
})

const args = process.argv.slice(2)
const portIndex = args.indexOf('--port')
const port = portIndex >= 0 ? Number.parseInt(args[portIndex + 1]) : undefined

Object.values(tools).forEach((tool) => {
	mcp.addTool(tool as Parameters<typeof mcp.addTool>[0])
})
logger.info(`Loaded ${Object.keys(tools).length} tools`)

Object.values(prompts).forEach((prompt) => {
	mcp.addPrompt(prompt as Parameters<typeof mcp.addPrompt>[0])
})
logger.info(`Loaded ${Object.keys(prompts).length} prompts`)

mcp.addResource({
	uri: 'agentlens://annotations/list',
	name: 'All Annotation URLs',
	description: 'Get list of all page URLs with stored annotations',
	mimeType: 'application/json',
	load: async () => {
		const urls = await getAllStoredUrls()
		return { text: JSON.stringify({ urls, count: urls.length }, null, 2) }
	},
})

mcp.addResource({
	uri: 'agentlens://server/status',
	name: 'Sidecar Server Status',
	description: 'Get Sidecar service runtime status (PID, Port, etc.)',
	mimeType: 'application/json',
	load: async () => {
		try {
			const { homedir } = await import('node:os')
			const { join } = await import('node:path')
			const infoPath = join(homedir(), '.agentlens', 'server_info.json')
			const content = readFileSync(infoPath, 'utf-8')
			return { text: content }
		} catch (e) {
			return { text: JSON.stringify({ error: 'Server info not available', details: String(e) }) }
		}
	},
})

mcp.addResource({
	uri: 'agentlens://store/raw',
	name: 'Raw Annotation Store',
	description: 'Get full raw annotations.json data',
	mimeType: 'application/json',
	load: async () => {
		const { readAnnotations } = await import('./services/storage.js')
		const fullStore = await readAnnotations()
		return { text: JSON.stringify(fullStore, null, 2) }
	},
})

async function main() {
	await mcp.start({
		transportType: 'stdio',
	})

	startSidecar(port).catch((err) => {
		logger.error('Failed to start sidecar:', err)
	})

	logger.info('AgentLens server started with FastMCP')
}

await main().catch((error) => {
	logger.error('Fatal error:', error)
})

process.on('exit', (code) => {
	logger.info(`Process exiting with code ${code}`)
})
