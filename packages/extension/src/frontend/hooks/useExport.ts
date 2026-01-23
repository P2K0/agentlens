import { Annotation } from '@/frontend/types'

export const useExport = () => {
    const copyToClipboard = async (text: string) => {
        try {
            if (navigator.clipboard) {
                await navigator.clipboard.writeText(text)
                return true
            }
        } catch (err) {
            console.warn('[AgentLens] Clipboard API failed:', err)
        }

        try {
            const textArea = document.createElement("textarea")
            textArea.value = text
            textArea.style.position = "fixed"
            textArea.style.left = "-9999px"
            textArea.style.top = "0"
            document.body.appendChild(textArea)
            textArea.focus()
            textArea.select()
            const successful = document.execCommand('copy')
            document.body.removeChild(textArea)
            return successful
        } catch (err) {
            console.error('[AgentLens] All copy methods failed:', err)
            return false
        }
    }

    const exportMarkdown = async (annotations: Annotation[]) => {
        const currentUrl = window.location.href
        let md = '# AgentLens Annotations\n\n'
        md += `> Source Page: ${currentUrl}\n`
        md += `> Exported at: ${new Date().toLocaleString()}\n\n`

        md += '### Quick Instructions for AI Agent\n'
        md += 'To start fixing the issues described below, you can use the following command:\n'
        md += `\`fix_page_issues(url="${currentUrl}")\`\n\n`

        md += '---\n\n'

        if (annotations.length === 0) {
            md += '*No annotations recorded.*\n'
        } else {
            annotations.forEach((ann, index) => {
                md += `## ${index + 1}. Element\n\n`
                md += `- **Selector**: \`${ann.selector}\`\n`
                md += `- **Comment**: ${ann.comment}\n`
                md += '\n---\n\n'
            })
        }

        const success = await copyToClipboard(md)
        if (success) {
            console.log('[AgentLens] Markdown copied to clipboard')
        }
        return success
    }

    return { exportMarkdown }
}
