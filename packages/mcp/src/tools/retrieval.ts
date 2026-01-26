import { z } from 'zod'
import { getPageAnnotations, readAnnotations } from '@/services/storage.js'
import { broadcastUpdate } from '@/services/requestHandler.js'
import { SidecarEvents, AuditActions, AUDIT_LOG_PREFIX, SNAPSHOT_TIMEOUT_MS } from '@/constants/index.js'
import { logger } from '@/utils/logger.js'
import type { Annotation, GetAnnotationsParams, GetAnnotationSnapshotParams } from '@/types/index.js'

export const getAnnotationsTool = {
	name: 'get_annotations',
	description:
		'Universal tool for retrieving annotation data. Supports fetching by page or project, filtering by status (open/resolved/all), and returning in JSON or Markdown format.',
	parameters: z.object({
		scope: z.enum(['page', 'project']).default('page').describe('Scope: specific page (page) or all pages (project)'),
		url: z.string().optional().describe('Page URL. Required when scope=page.'),
		status: z.enum(['all', 'open', 'resolved']).default('open').describe('Filter status: Open, Resolved, or All'),
		format: z
			.enum(['json', 'markdown'])
			.default('json')
			.describe('Return format: Structured data (json) or human-readable report (markdown)'),
	}),
	execute: async ({ scope, url, status, format }: GetAnnotationsParams) => {
		broadcastUpdate(SidecarEvents.Update, {
			type: 'audit',
			action: AuditActions.READ_ANNOTATIONS,
			message: `${AUDIT_LOG_PREFIX}: AI is reading annotation data (Scope: ${scope}, Status: ${status})`,
		})

		let targetAnnotations: Annotation[] = []

		if (scope === 'page') {
			if (!url) {
				return JSON.stringify({ error: 'URL parameter is required when scope is page' })
			}
			targetAnnotations = await getPageAnnotations(url)
		} else {
			const store = await readAnnotations()

			targetAnnotations = Object.values(store).flat()
		}

		if (status !== 'all') {
			const isResolved = status === 'resolved'
			targetAnnotations = targetAnnotations.filter((a: Annotation) => !!a.resolved === isResolved)
		}

		targetAnnotations.sort((a: Annotation, b: Annotation) => b.timestamp - a.timestamp)

		const count = targetAnnotations.length

		if (format === 'markdown') {
			if (count === 0) {
				return `# Annotation Report\n\nNo matching annotations found.`
			}
			const lines = [
				`# Annotation Report`,
				``,
				`**Scope**: ${scope === 'page' ? url : 'Project'}`,
				`**Status**: ${status}`,
				`**Count**: ${count}`,
				``,
				`---`,
				``,
			]

			targetAnnotations.forEach((a: Annotation, i: number) => {
				lines.push(
					`## ${i + 1}. [${a.selector.split('>').pop()?.trim() || 'Element'}]`,
					`- **Content**: ${a.comment}`,
					`- **Status**: ${a.resolved ? 'Resolved' : 'Open'}`,
				)
				if (scope === 'project') lines.push(`- **Page**: ${searchUrlForAnnotation(a.id)}`)
				if (a.cssProperties && Object.keys(a.cssProperties).length > 0) {
					lines.push(`- **CSS**: ${JSON.stringify(a.cssProperties).slice(0, 100)}...`)
				}
				lines.push(``)
			})
			return lines.join('\n')
		}

		return JSON.stringify({
			scope,
			url: url || 'ALL',
			status,
			count,
			annotations: targetAnnotations.map((a: Annotation) => ({
				id: a.id,
				selector: a.selector,
				comment: a.comment,
				resolved: a.resolved,
				timestamp: new Date(a.timestamp).toISOString(),
				hasSnapshot: !!a.snapshot,
			})),
		})
	},
}

function searchUrlForAnnotation(id: string): string {
	return 'Check JSON for details'
}

export const getAnnotationSnapshotTool = {
	name: 'get_annotation_snapshot',
	description:
		'Retrieve the visual snapshot (Base64 image data) for a specific annotation. Call this only when get_annotations returns hasSnapshot=true.',
	parameters: z.object({
		url: z.string().describe('Page URL'),
		annotationId: z.string().describe('Annotation ID'),
	}),
	execute: async ({ url, annotationId }: GetAnnotationSnapshotParams) => {
		broadcastUpdate(SidecarEvents.Update, {
			type: 'audit',
			action: AuditActions.REQUEST_SNAPSHOT,
			message: `${AUDIT_LOG_PREFIX}: AI is requesting visual snapshot for annotation ${annotationId.slice(0, 8)}`,
		})
		const annotations = await getPageAnnotations(url)
		const annotation = annotations.find((a: Annotation) => a.id === annotationId)

		if (!annotation) {
			return JSON.stringify({ error: 'Annotation not found' })
		}

		if (!annotation.snapshot) {
			logger.info(`[MCP] Requesting snapshot for annotation ${annotationId}...`)
			broadcastUpdate(SidecarEvents.RequestSnapshot, {
				url,
				annotationId,
				selector: annotation.selector,
			})

			const startTime = Date.now()
			const TIMEOUT_MS = SNAPSHOT_TIMEOUT_MS

			while (Date.now() - startTime < TIMEOUT_MS) {
				await new Promise((resolve) => setTimeout(resolve, 500))

				const currentAnnotations = await getPageAnnotations(url)
				const updatedAnnotation = currentAnnotations.find((a: Annotation) => a.id === annotationId)

				if (updatedAnnotation?.snapshot) {
					return JSON.stringify({
						id: updatedAnnotation.id,
						url,
						snapshot: updatedAnnotation.snapshot,
						message: 'Real-time snapshot acquired. decode Base64 to view.',
					})
				}
			}

			return JSON.stringify({
				error: 'Snapshot not available and realtime request timed out. Ensure browser extension is active.',
			})
		}

		return JSON.stringify({
			id: annotation.id,
			url,
			snapshot: annotation.snapshot,
			message: 'Please decode Base64 field to view image',
		})
	},
}
