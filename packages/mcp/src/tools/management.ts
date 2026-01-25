import { z } from 'zod'
import { getPageAnnotations, savePageAnnotations, clearPageAnnotations } from '../services/storage.js'
import { requestVerification, broadcastUpdate, broadcastAudit } from '../services/requestHandler.js'
import { SidecarEvents } from '../constants/index.js'
import type { Annotation } from '../types/index.js'

export const verifyFixTool = {
	name: 'verify_fix',
	description:
		'Request page-side real-time verification of the fix. This compares current element styles with initial styles.',
	parameters: z.object({
		url: z.string().describe('Page URL'),
		annotationId: z.string().describe('Annotation ID to verify'),
	}),
	execute: async ({ url, annotationId }: { url: string; annotationId: string }) => {
		try {
			broadcastAudit('VERIFY_START', `Requesting verification for annotation ${annotationId}...`)
			const result = await requestVerification(annotationId, url)
			const details = result.details as { message?: string } | undefined

			if (result.status === 'success') {
				broadcastAudit('VERIFY_PASS', `Annotation ${annotationId} verified: ${details?.message || 'Approved by user'}`)
				return JSON.stringify({
					success: true,
					message: `Verification Successful: ${details?.message || 'Fix is effective'}`,
					details: result.details,
				})
			} else {
				broadcastAudit(
					'VERIFY_FAIL',
					`Annotation ${annotationId} verification failed: ${details?.message || 'User rejected or timeout'}`,
				)
				return JSON.stringify({
					success: false,
					message: `Verification Failed: ${details?.message || 'Fix not effective'}`,
					details: result.details,
				})
			}
		} catch (error) {
			broadcastAudit(
				'VERIFY_ERROR',
				`Verification request error: ${error instanceof Error ? error.message : String(error)}`,
			)
			return JSON.stringify({
				success: false,
				error: error instanceof Error ? error.message : String(error),
			})
		}
	},
}

export const resolveAnnotationsTool = {
	name: 'resolve_annotations',
	description: 'Mark annotations as resolved. Supports single, multiple, or batch resolve all.',
	parameters: z.object({
		url: z.string().describe('Page URL'),
		annotationIds: z
			.array(z.string())
			.optional()
			.describe('List of IDs to resolve. Resolves all if empty and resolveAll=true.'),
		resolveAll: z.boolean().optional().describe('Resolve all unresolved annotations on page'),
		resolution: z.string().optional().describe('Resolution note/remark'),
	}),
	execute: async ({
		url,
		annotationIds,
		resolveAll,
		resolution,
	}: {
		url: string
		annotationIds?: string[]
		resolveAll?: boolean
		resolution?: string
	}) => {
		const annotations = await getPageAnnotations(url)
		let targetAnnotations = []
		let message = ''

		if (resolveAll) {
			targetAnnotations = annotations.filter((a: Annotation) => !a.resolved)
			message = `Batch resolved ${targetAnnotations.length} annotations`
		} else if (annotationIds && annotationIds.length > 0) {
			targetAnnotations = annotations.filter((a: Annotation) => annotationIds.includes(a.id))
			message = `Marked ${targetAnnotations.length} annotations as resolved`
		} else {
			return JSON.stringify({ success: false, error: 'Must provide annotationIds or set resolveAll=true' })
		}

		if (targetAnnotations.length === 0) {
			return JSON.stringify({
				success: true,
				message: 'No matching pending annotations found',
				resolved: 0,
			})
		}

		targetAnnotations.forEach((a: Annotation) => {
			a.resolved = true
		})

		await savePageAnnotations(url, annotations)

		broadcastUpdate(SidecarEvents.Update, { timestamp: Date.now() })
		broadcastAudit('RESOLVE', `${message}: ${resolution || 'User action'}`)

		return JSON.stringify({
			success: true,
			message,
			resolvedCount: targetAnnotations.length,
			resolution: resolution || 'Fixed',
			resolvedIds: targetAnnotations.map((a: Annotation) => a.id),
		})
	},
}

export const clearAnnotationsTool = {
	name: 'clear_annotations',
	description: 'Clear all annotations for a page. Use with caution.',
	parameters: z.object({
		url: z.string().describe('Page URL to clear'),
	}),
	execute: async ({ url }: { url: string }) => {
		const current = await getPageAnnotations(url)
		const count = current.length

		if (count === 0) {
			return JSON.stringify({
				url,
				success: true,
				message: 'No annotations to clear for this page',
				cleared: 0,
			})
		}

		await clearPageAnnotations(url)

		broadcastUpdate(SidecarEvents.Update, { timestamp: Date.now() })
		broadcastAudit('CLEAR_ALL', `Cleared all annotations for page (${count})`)

		return JSON.stringify({
			url,
			success: true,
			message: `Cleared ${count} annotations`,
			cleared: count,
		})
	},
}

export const broadcastLogTool = {
	name: 'broadcast_log',
	description: 'Broadcast audit log to browser. Call after long-running operations (like code mods) to notify user.',
	parameters: z.object({
		action: z.string().describe('Action name, e.g., CODE_MODIFIED, ANALYSIS_DONE'),
		message: z.string().describe('Log message body'),
	}),
	execute: async ({ action, message }: { action: string; message: string }) => {
		broadcastAudit(action, message)
		return JSON.stringify({
			success: true,
			message: `Broadcasted log: [${action}] ${message}`,
		})
	},
}
