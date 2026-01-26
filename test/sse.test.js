import { EventSource } from 'eventsource'
import fetch from 'node-fetch'

const PORT = 6100
const BASE_URL = `http://127.0.0.1:${PORT}/agentlens/api/v1`

async function main() {
	console.log(`Payload: Connecting to SSE at ${BASE_URL}/events`)

	const es = new EventSource(`${BASE_URL}/events`)

	es.onopen = () => {
		console.log('✔ SSE Connection opened!')
		setTimeout(triggerSync, 1000)
		setTimeout(triggerVerify, 2000)
	}

	es.onmessage = (event) => {
		console.log('✔ Received MESSAGE:', event.data)
	}

	es.addEventListener('update', (event) => {
		console.log('✔ Received UPDATE event:', event.data)
	})

	es.addEventListener('verify_fix', (event) => {
		console.log('✔ Received VERIFY_FIX event:', event.data)
	})

	es.onerror = (err) => {
		console.error('✘ SSE Error:', err)
	}

	setTimeout(() => {
		console.log('Test finished, closing.')
		es.close()
		process.exit(0)
	}, 5000)
}

async function triggerSync() {
	console.log('>>> Triggering Sync...')
	try {
		const res = await fetch(`${BASE_URL}/sync`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				url: 'http://test-script.com',
				annotations: [{ id: 'test', selector: 'body', comment: 'test', resolved: false, timestamp: Date.now() }],
			}),
		})
		console.log(`<<< Sync response: ${res.status}`)
	} catch (e) {
		console.error('✘ Sync failed:', e)
	}
}

async function triggerVerify() {
	console.log('>>> Triggering Verify Fix...')
	try {
		const res = await fetch(`${BASE_URL}/request-verify`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				pageUrl: 'http://test-script.com',
				annotationId: 'test_verify_id',
			}),
		})
		console.log(`<<< Verify response: ${res.status}`)
	} catch (e) {
		console.error('✘ Verify req failed:', e)
	}
}

await main()
