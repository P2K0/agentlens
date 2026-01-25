import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { stream } from 'hono/streaming'
import { getPageAnnotations, savePageAnnotations } from './storage.js'
import { type Annotation } from '../types/index.js'
import { SidecarEvents, API_BASE_PATH } from '../constants/index.js'
import { logger } from '../utils/logger.js'

const app = new Hono().basePath(API_BASE_PATH)

app.use(
	'/*',
	cors({
		origin: '*',
		allowHeaders: ['Content-Type', 'Authorization'],
		allowMethods: ['POST', 'GET', 'OPTIONS'],
		exposeHeaders: ['Content-Length'],
		maxAge: 600,
	}),
)

interface SseConnection {
	url: string
	write: (data: string) => Promise<void>
}

const sseConnections = new Set<SseConnection>()

interface VerificationResult {
	status: 'success' | 'failed'
	details?: unknown
}

const pendingVerifications = new Map<string, (result: VerificationResult) => void>()

export function broadcastUpdate(type: string, data?: unknown) {
	const message = `event: ${type}\ndata: ${JSON.stringify(data || {})}\n\n`
	logger.debug(`[Sidecar] Broadcasting ${type} to ${sseConnections.size} clients`)
	if (sseConnections.size === 0) {
		logger.warn('[Sidecar] No clients connected to receive broadcast')
	}
	for (const conn of sseConnections) {
		conn.write(message).catch(() => {
			sseConnections.delete(conn)
		})
	}
}

export function broadcastAudit(action: string, message: string) {
	broadcastUpdate(SidecarEvents.Audit, {
		type: 'audit',
		action,
		message,
		timestamp: Date.now(),
	})
}

export function getConnectedClientsCount(): number {
	return sseConnections.size
}

export async function requestVerification(
	annotationId: string,
	url: string,
	timeout = 300000,
): Promise<VerificationResult> {
	return new Promise((resolve, reject) => {
		const timer = setTimeout(() => {
			pendingVerifications.delete(annotationId)
			reject(new Error(`Verification timeout for ${annotationId}`))
		}, timeout)

		pendingVerifications.set(annotationId, (result) => {
			clearTimeout(timer)
			pendingVerifications.delete(annotationId)
			resolve(result)
		})

		broadcastUpdate(SidecarEvents.VerifyFix, { annotationId, url })
	})
}

app.get('/health', (c) => {
	return c.json({ status: 'ok', service: 'agentlens-sidecar', time: new Date().toISOString() })
})

app.get('/events', (c) => {
	c.header('Content-Type', 'text/event-stream')
	c.header('Cache-Control', 'no-cache')
	c.header('Connection', 'keep-alive')
	return stream(c, async (s) => {
		s.onAbort(() => {
			logger.info('[Sidecar/Hono] Client disconnected from SSE stream')
			const target = Array.from(sseConnections).find((conn) => (conn as any).stream === s)
			if (target) sseConnections.delete(target)
		})

		const conn: SseConnection = {
			url: c.req.raw.url,
			write: async (data: string) => {
				await s.write(data)
			},
		}

		;(conn as any).stream = s

		sseConnections.add(conn)

		await s.write('data: connected\n\n')

		while (true) {
			await s.write(': keep-alive\n\n')
			await s.sleep(15000)
		}
	})
})

app.get('/annotations', async (c) => {
	const pageUrl = c.req.query('url')
	if (!pageUrl) {
		return c.json({ error: 'Missing url parameter' }, 400)
	}

	try {
		const annotations = await getPageAnnotations(pageUrl)
		return c.json({ success: true, count: annotations.length, annotations })
	} catch (e) {
		return c.json({ error: String(e) }, 500)
	}
})

app.post('/sync', async (c) => {
	try {
		const { url, annotations } = (await c.req.json()) as { url: string; annotations: Annotation[] }
		if (!url || !Array.isArray(annotations)) {
			return c.json({ error: 'Invalid payload: url and annotations required' }, 400)
		}

		await savePageAnnotations(url, annotations)
		logger.info(`[Sidecar/Hono] Synced ${annotations.length} annotations for ${url}`)

		return c.json({ success: true, count: annotations.length })
	} catch (e) {
		return c.json({ error: String(e) }, 500)
	}
})

app.post('/request-verify', async (c) => {
	try {
		const { annotationId, pageUrl } = await c.req.json()
		requestVerification(annotationId, pageUrl || '').catch(() => {})
		return c.json({ success: true, message: 'Verification request broadcasted' }, 202)
	} catch (e) {
		return c.json({ error: String(e) }, 500)
	}
})

app.post('/verify-result', async (c) => {
	try {
		const { annotationId, status, details } = await c.req.json()
		if (!annotationId) {
			return c.json({ error: 'annotationId required' }, 400)
		}

		logger.info(`[Sidecar/Hono] Received verification result for ${annotationId}: ${status}`)

		const resolver = pendingVerifications.get(annotationId)
		if (resolver) {
			resolver({ status, details })
			return c.json({ success: true })
		} else {
			return c.json({ error: 'No pending verification found for this ID' }, 404)
		}
	} catch (e) {
		return c.json({ error: String(e) }, 500)
	}
})

export default app
