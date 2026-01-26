import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { stream } from 'hono/streaming'
import { getPageAnnotations, savePageAnnotations } from '@/services/storage.js'
import { type Annotation, type SseConnection, type IVerificationResult } from '@/types/index.js'
import {
	SidecarEvents,
	API_BASE_PATH,
	API_ENDPOINTS,
	HttpStatus,
	HttpHeader,
	MimeType,
	DEFAULT_VERIFICATION_TIMEOUT,
	SSE_KEEPALIVE_INTERVAL,
} from '@/constants/index.js'
import { logger } from '@/utils/logger.js'

const app = new Hono().basePath(API_BASE_PATH)

app.use(
	'/*',
	cors({
		origin: '*',
		allowHeaders: [HttpHeader.CONTENT_TYPE, HttpHeader.AUTHORIZATION],
		allowMethods: ['POST', 'GET', 'OPTIONS'],
		exposeHeaders: [HttpHeader.CONTENT_LENGTH],
		maxAge: 600,
	}),
)

const sseConnections = new Set<SseConnection>()

const pendingVerifications = new Map<string, (result: IVerificationResult) => void>()

export function broadcastUpdate(type: string, data?: unknown) {
	const message = `event: ${type}\ndata: ${JSON.stringify(data || {})}\n\n`
	logger.debug(`[Sidecar] Broadcasting ${type} to ${sseConnections.size} clients`)
	if (sseConnections.size === 0) {
		logger.warn('[Sidecar] No clients connected to receive broadcast')
	}
	for (const conn of sseConnections) {
		conn.write(message).catch((err) => {
			logger.debug('[Sidecar] Failed to send update to client, removing connection', err)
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
	timeout = DEFAULT_VERIFICATION_TIMEOUT,
): Promise<IVerificationResult> {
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

app.get(API_ENDPOINTS.HEALTH, (c) => {
	return c.json({ status: 'ok', service: 'agentlens-sidecar', time: new Date().toISOString() })
})

app.get(API_ENDPOINTS.EVENTS, (c) => {
	c.header(HttpHeader.CONTENT_TYPE, MimeType.EVENT_STREAM)
	c.header(HttpHeader.CACHE_CONTROL, 'no-cache')
	c.header(HttpHeader.CONNECTION, 'keep-alive')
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
			await s.sleep(SSE_KEEPALIVE_INTERVAL)
		}
	})
})

app.get(API_ENDPOINTS.ANNOTATIONS, async (c) => {
	const pageUrl = c.req.query('url')
	if (!pageUrl) {
		return c.json({ error: 'Missing url parameter' }, HttpStatus.BAD_REQUEST)
	}

	try {
		const annotations = await getPageAnnotations(pageUrl)
		return c.json({ success: true, count: annotations.length, annotations })
	} catch (e) {
		return c.json({ error: String(e) }, HttpStatus.INTERNAL_SERVER_ERROR)
	}
})

app.post(API_ENDPOINTS.SYNC, async (c) => {
	try {
		const { url, annotations } = (await c.req.json()) as { url: string; annotations: Annotation[] }
		if (!url || !Array.isArray(annotations)) {
			return c.json({ error: 'Invalid payload: url and annotations required' }, HttpStatus.BAD_REQUEST)
		}

		await savePageAnnotations(url, annotations)
		logger.info(`[Sidecar / Hono] Synced ${annotations.length} annotations for ${url}`)

		return c.json({ success: true, count: annotations.length })
	} catch (e) {
		return c.json({ error: String(e) }, HttpStatus.INTERNAL_SERVER_ERROR)
	}
})

app.post(API_ENDPOINTS.REQUEST_VERIFY, async (c) => {
	try {
		const { annotationId, pageUrl } = await c.req.json()
		requestVerification(annotationId, pageUrl || '').catch((err) => {
			logger.error(`[Sidecar] Verification request failed for ${annotationId}: `, err)
		})
		return c.json({ success: true, message: 'Verification request broadcasted' }, HttpStatus.ACCEPTED)
	} catch (e) {
		return c.json({ error: String(e) }, HttpStatus.INTERNAL_SERVER_ERROR)
	}
})

app.post(API_ENDPOINTS.VERIFY_RESULT, async (c) => {
	try {
		const { annotationId, status, details } = await c.req.json()
		if (!annotationId) {
			return c.json({ error: 'annotationId required' }, HttpStatus.BAD_REQUEST)
		}

		logger.info(`[Sidecar / Hono] Received verification result for ${annotationId}: ${status} `)

		const resolver = pendingVerifications.get(annotationId)
		if (resolver) {
			resolver({ status, details })
			return c.json({ success: true })
		} else {
			return c.json({ error: 'No pending verification found for this ID' }, HttpStatus.NOT_FOUND)
		}
	} catch (e) {
		return c.json({ error: String(e) }, HttpStatus.INTERNAL_SERVER_ERROR)
	}
})

export default app
