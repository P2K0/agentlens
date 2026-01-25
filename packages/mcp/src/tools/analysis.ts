import { z } from 'zod'
import { getUnresolvedAnnotations } from '../services/storage.js'

export const analyzeAnnotationsTool = {
	name: 'analyze_annotations',
	description: 'Analyze page annotations and categorize them (UI/UX, Bug, Feature), sorted by priority.',
	parameters: z.object({
		url: z.string().describe('Target Page URL'),
	}),
	execute: async ({ url }: { url: string }) => {
		const annotations = await getUnresolvedAnnotations(url)

		if (annotations.length === 0) {
			return JSON.stringify({
				url,
				count: 0,
				message: 'No pending annotations found for this page',
				analysis: [],
			})
		}

		const categorize = (comment: string) => {
			const lower = comment.toLowerCase()

			if (/bug|crash|broken|fail|error|exception/.test(lower)) {
				return { category: 'bug', priority: 'high' }
			}
			if (/color|font|size|margin|padding|layout|style|spacing|align/.test(lower)) {
				return { category: 'ui', priority: 'medium' }
			}
			if (/experience|interaction|animation|response|slow|lag|ux|flow/.test(lower)) {
				return { category: 'ux', priority: 'medium' }
			}
			if (/add|new|want|need|feature|request|wish/.test(lower)) {
				return { category: 'feature', priority: 'low' }
			}

			return { category: 'other', priority: 'low' }
		}

		const analyzed = annotations.map((a: { comment: string; id: string }) => {
			const { category, priority } = categorize(a.comment)
			return {
				id: a.id,
				category,
				priority,
				summary: a.comment.slice(0, 50) + (a.comment.length > 50 ? '...' : ''),
				originalComment: a.comment,
			}
		})

		const priorityOrder = { high: 0, medium: 1, low: 2 }
		analyzed.sort(
			(a: { priority: string }, b: { priority: string }) =>
				priorityOrder[a.priority as keyof typeof priorityOrder] -
				priorityOrder[b.priority as keyof typeof priorityOrder],
		)

		return JSON.stringify({
			url,
			count: annotations.length,
			analysis: analyzed,
		})
	},
}

export const fixPageIssuesTool = {
	name: 'fix_page_issues',
	description:
		'Automatically analyze all unresolved annotations on the page and provide detailed context for AI to fix issues. Combines annotation list, snapshots, and categorization.',
	parameters: z.object({
		url: z.string().describe('Page URL to fix'),
		autoMode: z
			.boolean()
			.default(true)
			.describe('Enable auto-analysis mode. If true, aggregates all relevant info for AI.'),
	}),
	execute: async ({ url }: { url: string; autoMode?: boolean }) => {
		const annotations = await getUnresolvedAnnotations(url)

		if (annotations.length === 0) {
			return `Page ${url} has no unresolved annotations.`
		}

		const report: string[] = [
			`# Diagnostic Report: ${url}`,
			`Found ${annotations.length} unresolved issues.`,
			'',
			'---',
			'',
		]

		for (const [index, a] of annotations.entries()) {
			report.push(`### Issue ${index + 1}: ${a.comment}`, `- **ID**: \`${a.id}\``, `- **Element**: \`${a.selector}\``)

			if (a.snapshot) {
				report.push(
					`- **Visual Context**: [Snapshot Available] (Call get_annotation_snapshot to retrieve Base64 image)`,
				)
			}

			if (a.cssProperties && Object.keys(a.cssProperties).length > 0) {
				report.push(`- **Key Styles**:`)
				Object.entries(a.cssProperties).forEach(([k, v]) => {
					report.push(`  - \`${k}\`: ${v}`)
				})
			}
			report.push('')
		}

		report.push(
			'---',
			'**Next Steps**:',
			'1. Locate relevant components in the codebase using the selector.',
			'2. If visual context is needed, call `get_annotation_snapshot` to get the snapshot.',
			'3. After fixing, you **MUST** call `verify_fix` to request page-side verification. This allows the user to manually check the result.',
			'4. An annotation is only resolved after user confirmation. Do NOT call `resolve_annotation` directly unless purely automated.',
		)

		if (annotations.some((a: { snapshot?: string }) => a.snapshot)) {
			report.push(
				'',
				'**Visual Aid Hint**:',
				'Snapshots detected. If text description is insufficient, please use `get_annotation_snapshot`.',
			)
		}

		return report.join('\n')
	},
}
