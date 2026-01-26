import { z } from 'zod'
import { getPageAnnotations, savePageAnnotations, clearPageAnnotations } from '@/services/storage.js'
import { requestVerification, broadcastUpdate, broadcastAudit } from '@/services/requestHandler.js'
import { SidecarEvents, AuditActions } from '@/constants/index.js'
import { logger } from '@/utils/logger.js'
import type {
	Annotation,
	VerifyFixParams,
	ResolveAnnotationsParams,
	ClearAnnotationsParams,
	BroadcastLogParams,
} from '@/types/index.js'

export const verifyFixTool = {
	name: 'verify_fix',
	description:
		'Request page-side real-time verification of the fix. This compares current element styles with initial styles.',
	parameters: z.object({
		url: z.string().describe('Page URL'),
		annotationId: z.string().describe('Annotation ID to verify'),
	}),
	execute: async ({ url, annotationId }: VerifyFixParams) => {
		try {
			broadcastAudit(AuditActions.VERIFY_START, `Requesting verification for annotation ${annotationId}...`)

			const annotations = await getPageAnnotations(url)
			const annotation = annotations.find((a) => a.id === annotationId)

			const result = await requestVerification(annotationId, url)
			const details = result.details as { message?: string } | undefined

			if (result.status === 'success') {
				if (annotation) {
					if (!annotation.tags) annotation.tags = []
					if (!annotation.tags.includes('fixed')) annotation.tags.push('fixed')
					annotation.tags = annotation.tags.filter((t) => t !== 'verification-failed')
					await savePageAnnotations(url, annotations)
				}

				broadcastAudit(AuditActions.VERIFY_PASS, `Annotation ${annotationId} verified and accepted by user.`)
				return JSON.stringify({
					success: true,
					message: `Verification Successful: ${details?.message || 'Approved by user'}`,
					details: result.details,
				})
			} else {
				const rejectionReason = details?.message || 'User rejected the fix'

				if (annotation) {
					if (!annotation.tags) annotation.tags = []
					if (!annotation.tags.includes('verification-failed')) annotation.tags.push('verification-failed')
					annotation.tags = annotation.tags.filter((t) => t !== 'fixed')

					if (!annotation.comment.includes('[VERIFICATION FAILED]')) {
						annotation.comment = `${annotation.comment}\n\n[VERIFICATION FAILED]: ${rejectionReason}`
					}

					await savePageAnnotations(url, annotations)
				}

				broadcastAudit(AuditActions.VERIFY_REJECTED, `Annotation ${annotationId} rejected/failed: ${rejectionReason}`)
				return JSON.stringify({
					success: false,
					message: `Verification Failed: ${rejectionReason}`,
					details: result.details,
				})
			}
		} catch (error) {
			broadcastAudit(
				AuditActions.VERIFY_ERROR,
				`Verification request error: ${error instanceof Error ? error.message : String(error)}`,
			)
			logger.error(`Verification tool error:`, error)
			return JSON.stringify({
				success: false,
				error: error instanceof Error ? error.message : String(error),
			})
		}
	},
}

export const resolveAnnotationsTool = {
	name: 'resolve_annotations',
	description:
		'Mark annotations as resolved. Supports single, multiple, or batch resolve all. WARNING: Do NOT use this tool to mark fixes as complete after code changes. Use `verify_fix` instead to allow user verification first.',
	parameters: z.object({
		url: z.string().describe('Page URL'),
		annotationIds: z
			.array(z.string())
			.optional()
			.describe('List of IDs to resolve. Resolves all if empty and resolveAll=true.'),
		resolveAll: z.boolean().optional().describe('Resolve all unresolved annotations on page'),
		resolution: z.string().optional().describe('Resolution note/remark'),
	}),
	execute: async ({ url, annotationIds, resolveAll, resolution }: ResolveAnnotationsParams) => {
		try {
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
			broadcastAudit(AuditActions.RESOLVE, `${message}: ${resolution || 'User action'}`)

			return JSON.stringify({
				success: true,
				message,
				resolvedCount: targetAnnotations.length,
				resolution: resolution || 'Fixed',
				resolvedIds: targetAnnotations.map((a: Annotation) => a.id),
			})
		} catch (error) {
			logger.error('Resolve tool error:', error)
			return JSON.stringify({
				success: false,
				error: error instanceof Error ? error.message : String(error),
			})
		}
	},
}

export const clearAnnotationsTool = {
	name: 'clear_annotations',
	description: 'Clear all annotations for a page. Use with caution.',
	parameters: z.object({
		url: z.string().describe('Page URL to clear'),
	}),
	execute: async ({ url }: ClearAnnotationsParams) => {
		try {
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
			broadcastAudit(AuditActions.CLEAR_ALL, `Cleared all annotations for page (${count})`)

			return JSON.stringify({
				url,
				success: true,
				message: `Cleared ${count} annotations`,
				cleared: count,
			})
		} catch (error) {
			logger.error('Clear tool error:', error)
			return JSON.stringify({
				success: false,
				error: error instanceof Error ? error.message : String(error),
			})
		}
	},
}

export const broadcastLogTool = {
	name: 'broadcast_log',
	description: 'Broadcast audit log to browser. Call after long-running operations (like code mods) to notify user.',
	parameters: z.object({
		action: z.string().describe('Action name, e.g., CODE_MODIFIED, ANALYSIS_DONE'),
		message: z.string().describe('Log message body'),
	}),
	execute: async ({ action, message }: BroadcastLogParams) => {
		broadcastAudit(action, message)
		return JSON.stringify({
			success: true,
			message: `Broadcasted log: [${action}] ${message}`,
		})
	},
}
