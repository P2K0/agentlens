import { getUnresolvedAnnotations } from '@/services/storage.js'
import type { DiagnosePageParams, GenerateFixPlanParams } from '@/types/index.js'

export const diagnosePagePrompt = {
	name: 'diagnose-page',
	description: 'Diagnose UI/UX issues on a page, returning an analysis report with categories and priorities',
	arguments: [
		{
			name: 'url',
			description: 'Target Page URL',
			required: true,
		},
	] as const,
	load: async ({ url }: DiagnosePageParams) => {
		const annotations = await getUnresolvedAnnotations(url)

		if (annotations.length === 0) {
			return {
				messages: [
					{
						role: 'user',
						content: {
							type: 'text',
							text: `Requesting UI/UX diagnosis for ${url}. Current scan shows no pending annotations. Please ask user if they want to manually add feedback.`,
						},
					},
				],
			}
		}

		let contextText = `Please act as a Senior UI/UX Engineer and diagnose the following issues on page ${url}:\n\n`

		annotations.forEach((a, i) => {
			contextText += `Issue ${i + 1}:\n`
			contextText += `- Description: ${a.comment}\n`
			contextText += `- Element: ${a.selector}\n`
			if (a.cssProperties) {
				contextText += `- Style Overview: ${JSON.stringify(a.cssProperties)}\n`
			}
			contextText += `\n`
		})

		contextText += `\nPlease output the diagnostic report in the following format:
1. Issue Category (Bug/UI/UX/Feature)
2. Priority Assessment
3. Potential Technical Causes
4. Preliminary Fix Suggestions

Please begin analysis.`

		return {
			messages: [
				{
					role: 'user',
					content: {
						type: 'text',
						text: contextText,
					},
				},
			],
		}
	},
}

export const fixPlanPrompt = {
	name: 'generate-fix-plan',
	description: 'Generate detailed code fix plan for page issues',
	arguments: [
		{
			name: 'url',
			description: 'Target Page URL',
			required: true,
		},
	] as const,
	load: async ({ url }: GenerateFixPlanParams) => {
		const annotations = await getUnresolvedAnnotations(url)

		if (annotations.length === 0) {
			return {
				messages: [
					{
						role: 'user',
						content: {
							type: 'text',
							text: `Page ${url} has no pending issues. Cannot generate fix plan.`,
						},
					},
				],
			}
		}

		let promptText = `I need to fix UI issues on page ${url}. Based on the following annotations, please generate detailed code fix steps:\n\n`

		annotations.forEach((a, i) => {
			promptText += `### Issue to Fix ${i + 1}\n`
			promptText += `- ID: ${a.id}\n`
			promptText += `- Problem: ${a.comment}\n`
			promptText += `- Target Element: ${a.selector}\n`
			if (a.snapshot) {
				promptText += `- [Contains Visual Snapshot, recommend calling get_annotation_snapshot to view]\n`
			}
			promptText += `\n`
		})

		promptText += `\nFor each issue, please provide:
1. Location Strategy: How to find this component in the codebase
2. Fix Code: Specific CSS/JS modification suggestions
3. Verification Method: How to verify the fix works

Note: After providing code changes, please remind me to use the verify_fix tool to verify.`

		return {
			messages: [
				{
					role: 'user',
					content: {
						type: 'text',
						text: promptText,
					},
				},
			],
		}
	},
}
