import { Annotation } from '@/frontend/types'
import { logger } from '@/frontend/utils/logger'
import { EXPORT_TEMPLATES } from '@/shared/constants'

export const useExport = () => {
	const copyToClipboard = async (text: string) => {
		try {
			if (navigator.clipboard) {
				await navigator.clipboard.writeText(text)
				return true
			}
		} catch (err) {
			logger.warn('Clipboard API failed:', err)
		}

		try {
			const textArea = document.createElement('textarea')
			textArea.value = text
			textArea.style.position = 'fixed'
			textArea.style.left = '-9999px'
			textArea.style.top = '0'
			document.body.appendChild(textArea)
			textArea.focus()
			textArea.select()

			const successful = document.execCommand('copy')
			textArea.remove()
			return successful
		} catch (err) {
			logger.error('All copy methods failed:', err)
			return false
		}
	}

	const exportMarkdown = async (annotations: Annotation[]) => {
		if (annotations.length === 0) {
			logger.warn('Export skipped: No annotations found')
			return false
		}

		const currentUrl = globalThis.location.href
		let md = EXPORT_TEMPLATES.HEADER.replace(/{url}/g, currentUrl).replace('{date}', new Date().toLocaleString())

		annotations.forEach((ann, index) => {
			md += EXPORT_TEMPLATES.ITEM.replace('{index}', (index + 1).toString())
				.replace('{selector}', ann.selector)
				.replace('{comment}', ann.comment)
		})

		const success = await copyToClipboard(md)
		if (success) {
			logger.info('Markdown copied to clipboard')
		}
		return success
	}

	return { exportMarkdown }
}
