import { serve } from '@hono/node-server'
import { existsSync } from 'node:fs'
import { writeFile, mkdir } from 'node:fs/promises'
import { join } from 'node:path'
import { homedir } from 'node:os'
import app from './requestHandler.js'
import { logger } from '../utils/logger.js'

const SIDECAR_PORT = 6100
const AGENTLENS_DIR = join(homedir(), '.agentlens')
const SERVER_INFO_FILE = join(AGENTLENS_DIR, 'server_info.json')

export async function startSidecar(startPort: number = SIDECAR_PORT): Promise<void> {
	logger.info(`[Sidecar] Initializing Hono service...`)

	return new Promise((resolve) => {
		const tryPort = (port: number) => {
			try {
				const server = serve(
					{
						fetch: app.fetch,
						port: port,
						hostname: '127.0.0.1',
					},
					async (info) => {
						logger.info(`[Sidecar] Hono server listening on http://127.0.0.1:${info.port}`)

						try {
							if (!existsSync(AGENTLENS_DIR)) {
								await mkdir(AGENTLENS_DIR, { recursive: true })
							}
							await writeFile(
								SERVER_INFO_FILE,
								JSON.stringify({
									port: info.port,
									pid: process.pid,
									status: 'online',
									timestamp: Date.now(),
									framework: 'hono',
								}),
								'utf-8',
							)
							logger.info(`[Sidecar] Server info updated at ${SERVER_INFO_FILE}`)
						} catch (err) {
							logger.error('[Sidecar] Failed to write server info file:', err)
						}
						resolve()
					},
				)

				server.on('error', (err: any) => {
					if (err.code === 'EADDRINUSE') {
						logger.warn(`[Sidecar] Port ${port} in use, trying ${port + 1}...`)
						if (port < startPort + 20) {
							tryPort(port + 1)
						} else {
							logger.error('[Sidecar] Fatal: No ports available in range.')
							resolve()
						}
					} else {
						logger.error(`[Sidecar] Server startup error: ${err.message}`)
						resolve()
					}
				})
			} catch (e) {
				logger.error('[Sidecar] Critical failure during startup:', e)
				resolve()
			}
		}

		tryPort(startPort)
	})
}
