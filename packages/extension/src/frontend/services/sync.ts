import type { Annotation, SettingsConfig, SyncPayload } from '@/frontend/types'
import {
  DEFAULT_SETTINGS,
  STORAGE_KEY_SETTINGS,
} from '@/shared/constants'

const getBaseUrl = async () => {
  const settings = await chrome.storage.sync.get(STORAGE_KEY_SETTINGS)
  const port =
    (settings[STORAGE_KEY_SETTINGS] as SettingsConfig)?.serverPort ||
    DEFAULT_SETTINGS.serverPort
  return `http://127.0.0.1:${port}`
}


let hasWarned = false

export async function syncToServer(url: string, annotations: Annotation[]): Promise<boolean> {
  try {
    const baseUrl = await getBaseUrl()
    const payload: SyncPayload = { url, annotations }

    const response = await fetch(`${baseUrl}/sync`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    })

    if (!response.ok) {
      console.warn('[AgentLens] Sync failed:', response.statusText)
      return false
    }

    const result = await response.json()
    console.log('[AgentLens] Synced:', result)
    return true
  } catch (error) {
    if (!hasWarned) {
      console.warn('[AgentLens] Sync server unavailable (Sidecar offline):', error)
      hasWarned = true
    }
    return false
  }
}


export async function checkServerHealth(): Promise<boolean> {
  try {
    const baseUrl = await getBaseUrl()
    const response = await fetch(`${baseUrl}/health`, {
      method: 'GET',
    })
    return response.ok
  } catch {
    return false
  }
}


export function generateMarkdownReport(url: string, annotations: Annotation[]): string {
  if (annotations.length === 0) {
    return `# 页面反馈报告\n\n**URL**: ${url}\n\n没有待处理的标注。`
  }

  const lines: string[] = [
    `# 页面反馈报告`,
    ``,
    `**URL**: ${url}`,
    `**标注数量**: ${annotations.length}`,
    `**生成时间**: ${new Date().toLocaleString()}`,
    ``,
    `---`,
    ``,
  ]

  annotations.forEach((a, index) => {
    lines.push(`## 问题 ${index + 1}`)
    lines.push(``)
    lines.push(`- **元素**: \`${a.selector}\``)
    lines.push(`- **反馈**: ${a.comment}`)
    if (a.rect) {
      lines.push(`- **位置**: (${Math.round(a.rect.x)}, ${Math.round(a.rect.y)})`)
      lines.push(`- **尺寸**: ${Math.round(a.rect.width)} × ${Math.round(a.rect.height)}`)
    }
    lines.push(``)
  })

  return lines.join('\n')
}


export async function copyReportToClipboard(url: string, annotations: Annotation[]): Promise<void> {
  const markdown = generateMarkdownReport(url, annotations)
  await navigator.clipboard.writeText(markdown)
}
