import type { Annotation, SettingsConfig, SyncPayload, SnapshotRequest, VerifyFixRequest } from '@/frontend/types'
import { logger } from '@/frontend/utils/logger'
import {
	ApiEndpoints,
	ContentType,
	DEFAULT_SETTINGS,
	Network,
	SidecarEvents,
	STORAGE_KEY_SETTINGS,
} from '@/shared/constants'

let cachedBaseUrl = `${Network.HTTP_PROTOCOL}://${Network.LOCALHOST}:${DEFAULT_SETTINGS.serverPort}`
let isDiscoveryDone = false

let START_PORT = DEFAULT_SETTINGS.serverPort
const MAX_PORT_RETRIES = 10

chrome.storage.sync.get([STORAGE_KEY_SETTINGS], (result) => {
	const config = result[STORAGE_KEY_SETTINGS] as SettingsConfig
	if (config?.serverPort) {
		START_PORT = config.serverPort
		cachedBaseUrl = `${Network.HTTP_PROTOCOL}://${Network.LOCALHOST}:${config.serverPort}`
		logger.debug('Initial server configuration loaded:', cachedBaseUrl)
	}
})

chrome.storage.onChanged.addListener((changes, areaName) => {
	if (areaName === 'sync' && changes[STORAGE_KEY_SETTINGS]) {
		const newConfig = changes[STORAGE_KEY_SETTINGS].newValue as SettingsConfig
		if (newConfig?.serverPort) {
			if (START_PORT !== newConfig.serverPort) {
				logger.info('Settings updated, resetting discovery with new port:', newConfig.serverPort)
				START_PORT = newConfig.serverPort
				cachedBaseUrl = `${Network.HTTP_PROTOCOL}://${Network.LOCALHOST}:${newConfig.serverPort}`
				isDiscoveryDone = false
				discoverSidecarUrl()
			}
		}
	}
})

async function discoverSidecarUrl(): Promise<string> {
	if (isDiscoveryDone) {
		return cachedBaseUrl
	}

	const isCustomPort = START_PORT !== DEFAULT_SETTINGS.serverPort
	logger.info('Starting Sidecar discovery. Starting port:', START_PORT)

	const portsToTry = isCustomPort ? [START_PORT] : Array.from({ length: MAX_PORT_RETRIES }, (_, i) => START_PORT + i)

	for (const port of portsToTry) {
		const url = `${Network.HTTP_PROTOCOL}://${Network.LOCALHOST}:${port}`
		try {
			const controller = new AbortController()
			const timeoutId = setTimeout(() => controller.abort(), 2000)

			const response = await fetch(`${url}${ApiEndpoints.HEALTH}`, {
				method: 'GET',
				signal: controller.signal,
			})

			clearTimeout(timeoutId)

			if (response.ok) {
				logger.info(`Sidecar confirmed at ${url}`)
				cachedBaseUrl = url
				isDiscoveryDone = true
				return url
			}
		} catch (err) {
			logger.debug(`Port ${port} is not responding and will be skipped.`, err)
		}
	}

	logger.warn('Sidecar not found on any port within scan range.')
	return cachedBaseUrl
}

const getBaseUrl = async () => {
	return await discoverSidecarUrl()
}

export async function getSidecarStatus(): Promise<{ online: boolean; port: number }> {
	const url = await getBaseUrl()
	try {
		const response = await fetch(`${url}${ApiEndpoints.HEALTH}`)
		if (response.ok) {
			const portStr = url.split(':').pop() || String(START_PORT)
			return { online: true, port: Number.parseInt(portStr, 10) }
		}
	} catch (err) {
		logger.debug('Health check failed for', url, err)
	}

	return { online: false, port: 0 }
}

let hasWarned = false

export async function syncToServer(url: string, annotations: Annotation[]): Promise<boolean> {
	try {
		const baseUrl = await getBaseUrl()
		const payload: SyncPayload = { url, annotations }

		logger.debug('Syncing annotations to server...', { url, count: annotations.length })

		const response = await fetch(`${baseUrl}${ApiEndpoints.SYNC}`, {
			method: 'POST',
			headers: {
				'Content-Type': ContentType.JSON,
			},
			body: JSON.stringify(payload),
		})

		if (!response.ok) {
			logger.warn('Sync request rejected by server:', response.statusText)
			return false
		}

		const result = await response.json()
		logger.mcp('Sync confirmed by server:', result)
		return true
	} catch (err) {
		if (!hasWarned) {
			logger.error('Sync failed (Server offline or unreachable):', err)
			hasWarned = true
		}
		return false
	}
}

export async function checkServerHealth(): Promise<boolean> {
	try {
		const baseUrl = await getBaseUrl()
		const response = await fetch(`${baseUrl}${ApiEndpoints.HEALTH}`, {
			method: 'GET',
		})
		return response.ok
	} catch (err) {
		logger.debug('Server health check error:', err)
		return false
	}
}

export async function fetchFromServer(url: string): Promise<Annotation[] | null> {
	try {
		const baseUrl = await getBaseUrl()
		logger.debug('Fetching annotations from server for URL:', url)

		const response = await fetch(`${baseUrl}${ApiEndpoints.ANNOTATIONS}?url=${encodeURIComponent(url)}`, {
			method: 'GET',
		})

		if (!response.ok) {
			logger.warn('Failed to fetch annotations from server:', response.statusText)
			return null
		}

		const data = await response.json()
		if (data.success && Array.isArray(data.annotations)) {
			logger.mcp(`Fetched ${data.annotations.length} annotations from server.`)
			return data.annotations
		}

		return null
	} catch (err) {
		logger.error('Error fetching from server:', err)
		return null
	}
}

export function subscribeToUpdates(
	onUpdate: () => void,
	onRequestSnapshot?: (req: SnapshotRequest) => void,
	onVerifyFix?: (req: VerifyFixRequest) => void,
	onAudit?: (message: string) => void,
): () => void {
	let eventSource: EventSource | null = null
	let retryTimeout: NodeJS.Timeout | null = null
	let retryCount = 0
	let isClosed = false

	const connect = async () => {
		if (isClosed) return

		const currentBaseUrl = await discoverSidecarUrl()
		const streamUrl = `${currentBaseUrl}${ApiEndpoints.EVENTS}`

		if (isClosed) return

		logger.info(`Connecting to SSE stream at ${streamUrl} (Attempt ${retryCount + 1})...`)

		eventSource = new EventSource(streamUrl)

		eventSource.onopen = () => {
			logger.info('SSE connection established.')
			retryCount = 0
		}

		eventSource.addEventListener(SidecarEvents.UPDATE, (event) => {
			logger.info('Received UPDATE event via SSE', event.data)
			try {
				const data = JSON.parse(event.data)
				if (data.type === 'audit') {
					logger.mcp(`AI Action [${data.action}]: ${data.message}`)
					if (onAudit) onAudit(data.message)
					return
				}
			} catch (e) {
				logger.error(e)
			}
			logger.mcp('Sidecar update event processing...')
			onUpdate()
		})

		eventSource.addEventListener(SidecarEvents.REQUEST_SNAPSHOT, (event) => {
			logger.mcp('Received remote snapshot request:', event.data)
			if (onRequestSnapshot) {
				try {
					const data = JSON.parse(event.data) as SnapshotRequest
					onRequestSnapshot(data)
				} catch (e) {
					logger.error('Malformed snapshot request received:', e)
				}
			}
		})

		eventSource.addEventListener(SidecarEvents.VERIFY_FIX, (event) => {
			logger.info('Received VERIFY_FIX event via SSE', event.data)
			logger.mcp('Received remote verification request:', event.data)
			if (onVerifyFix) {
				try {
					const data = JSON.parse(event.data) as VerifyFixRequest
					onVerifyFix(data)
				} catch (e) {
					logger.error('Malformed verification request received:', e)
				}
			}
		})

		eventSource.onerror = (err: any) => {
			if (eventSource?.readyState === EventSource.CLOSED) {
				logger.warn('SSE stream closed cleanly.')
			} else {
				logger.warn('SSE stream connection error:', err)
			}
			eventSource?.close()
			eventSource = null

			if (!isClosed) {
				const timeout = Math.min(1000 * Math.pow(2, retryCount), 10000)
				logger.info(`Reconnecting SSE in ${timeout}ms...`)
				retryCount++
				retryTimeout = setTimeout(connect, timeout)
			}
		}
	}

	connect()

	return () => {
		logger.debug('Closing SSE subscription completely.')
		isClosed = true
		if (retryTimeout) clearTimeout(retryTimeout)
		if (eventSource) eventSource.close()
	}
}

export function generateMarkdownReport(url: string, annotations: Annotation[]): string {
	if (annotations.length === 0) {
		return `# Page Feedback Report\n\n**URL**: ${url}\n\nNo pending annotations.`
	}

	const lines: string[] = [
		`# Page Feedback Report`,
		``,
		`**URL**: ${url}`,
		`**Count**: ${annotations.length}`,
		`**Generated At**: ${new Date().toLocaleString()}`,
		``,
		`---`,
		``,
	]

	annotations.forEach((a, index) => {
		lines.push(`## Issue ${index + 1}`, ``, `- **Element**: \`${a.selector}\``, `- **Feedback**: ${a.comment}`)
		if (a.rect) {
			lines.push(
				`- **Position**: (${Math.round(a.rect.x)}, ${Math.round(a.rect.y)})`,
				`- **Size**: ${Math.round(a.rect.width)} × ${Math.round(a.rect.height)}`,
			)
		}
		lines.push(``)
	})

	return lines.join('\n')
}

export async function copyReportToClipboard(url: string, annotations: Annotation[]): Promise<void> {
	const markdown = generateMarkdownReport(url, annotations)
	await navigator.clipboard.writeText(markdown)
}

export async function sendVerifyResult(annotationId: string, status: 'success' | 'failed', details?: unknown) {
	try {
		const baseUrl = await getBaseUrl()
		logger.info(`Sending verification result (${status}) for ${annotationId}`)

		await fetch(`${baseUrl}${ApiEndpoints.VERIFY_RESULT}`, {
			method: 'POST',
			headers: { 'Content-Type': ContentType.JSON },
			body: JSON.stringify({ annotationId, status, details }),
		})
	} catch (err) {
		logger.error('Failed to communicate verification result to server:', err)
	}
}
