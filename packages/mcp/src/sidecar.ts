import { createServer, IncomingMessage, ServerResponse } from 'node:http'
import { savePageAnnotations, type Annotation } from './storage.js'

const SIDECAR_PORT = 3002

interface SyncPayload {
  url: string
  annotations: Annotation[]
}

function parseBody(req: IncomingMessage): Promise<SyncPayload> {
  return new Promise((resolve, reject) => {
    let body = ''
    req.on('data', (chunk) => {
      body += chunk
    })
    req.on('end', () => {
      try {
        resolve(JSON.parse(body))
      } catch {
        reject(new Error('Invalid JSON'))
      }
    })
    req.on('error', reject)
  })
}

function sendJson(res: ServerResponse, status: number, data: object): void {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  })
  res.end(JSON.stringify(data))
}

export function startSidecar(): void {
  const server = createServer(async (req, res) => {
    if (req.method === 'OPTIONS') {
      res.writeHead(204, {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      })
      res.end()
      return
    }

    const url = req.url || '/'

    if (req.method === 'GET' && url === '/health') {
      sendJson(res, 200, { status: 'ok', service: 'agentlens-sidecar' })
      return
    }

    if (req.method === 'POST' && url === '/sync') {
      try {
        const payload = await parseBody(req)

        if (!payload.url || !Array.isArray(payload.annotations)) {
          sendJson(res, 400, { error: 'Invalid payload: url and annotations required' })
          return
        }

        await savePageAnnotations(payload.url, payload.annotations)
        sendJson(res, 200, { success: true, count: payload.annotations.length })

        console.error(
          `[Sidecar] Synced ${payload.annotations.length} annotations for ${payload.url}`,
        )
      } catch (e) {
        sendJson(res, 500, { error: String(e) })
      }
      return
    }

    sendJson(res, 404, { error: 'Not found' })
  })

  server.listen(SIDECAR_PORT, '127.0.0.1', () => {
    console.error(`[Sidecar] HTTP server listening on http://127.0.0.1:${SIDECAR_PORT}`)
  })

  server.on('error', (err) => {
    console.error(`[Sidecar] Server error: ${err.message}`)
  })
}
