import { z } from 'zod'
import { getUnresolvedAnnotations } from '@/services/storage.js'
import { AnnotationCategory, AnnotationPriority } from '@/constants/index.js'
import type { AnalyzeAnnotationsParams, FixPageIssuesParams, AnalyzedAnnotation } from '@/types/index.js'

export const analyzeAnnotationsTool = {
	name: 'analyze_annotations',
	description: 'Analyze page annotations and categorize them (UI/UX, Bug, Feature), sorted by priority.',
	parameters: z.object({
		url: z.string().describe('Target Page URL'),
	}),
	execute: async ({ url }: AnalyzeAnnotationsParams) => {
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
				return { category: AnnotationCategory.BUG, priority: AnnotationPriority.HIGH }
			}
			if (/color|font|size|margin|padding|layout|style|spacing|align/.test(lower)) {
				return { category: AnnotationCategory.UI, priority: AnnotationPriority.MEDIUM }
			}
			if (/experience|interaction|animation|response|slow|lag|ux|flow/.test(lower)) {
				return { category: AnnotationCategory.UX, priority: AnnotationPriority.MEDIUM }
			}
			if (/add|new|want|need|feature|request|wish/.test(lower)) {
				return { category: AnnotationCategory.FEATURE, priority: AnnotationPriority.LOW }
			}

			return { category: AnnotationCategory.OTHER, priority: AnnotationPriority.LOW }
		}

		const analyzed: AnalyzedAnnotation[] = annotations.map((a: { comment: string; id: string }) => {
			const { category, priority } = categorize(a.comment)
			return {
				id: a.id,
				category,
				priority,
				summary: a.comment.slice(0, 50) + (a.comment.length > 50 ? '...' : ''),
				originalComment: a.comment,
			}
		})

		const priorityOrder = {
			[AnnotationPriority.HIGH]: 0,
			[AnnotationPriority.MEDIUM]: 1,
			[AnnotationPriority.LOW]: 2,
		}
		analyzed.sort(
			(a: AnalyzedAnnotation, b: AnalyzedAnnotation) =>
				priorityOrder[a.priority as AnnotationPriority] - priorityOrder[b.priority as AnnotationPriority],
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
	execute: async ({ url }: FixPageIssuesParams) => {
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
			'**Next Steps & CRITICAL INSTRUCTIONS**:',
			'1. **STOP**: Before generating any code or making any changes, you **MUST** present this diagnostic report to the user and ask for permission to proceed with the fixes.',
			'2. **Confirmation**: Once the user approves, specify which issues you will address first.',
			'3. **Locate**: Find relevant components in the codebase using the selectors provided.',
			'4. **Snapshot**: If visual context is needed, use `get_annotation_snapshot`.',
			'5. **Verify**: After fixing, you **MUST** call `verify_fix` to trigger browser-side user verification. Wait for the user to click "Approve" or "Reject" in the browser.',
			'6. **Closure**: An annotation is ONLY resolved after the user clicks "Approve" in the browser verification dialog.',
			'',
			'> [!CAUTION]',
			'> **NEVER** call `resolve_annotations` directly after fixing code!',
			'> The `resolve_annotations` tool is ONLY for administrative cleanup, NOT for marking fixes as complete.',
			'> If you skip `verify_fix`, the user cannot provide feedback, breaking the feedback loop.',
			'',
			'> [!IMPORTANT]',
			'> Do NOT start fixing until the user says "Go ahead" or similar. Summarize the issues for the user first.',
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
