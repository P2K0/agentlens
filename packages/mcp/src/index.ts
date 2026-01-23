#!/usr/bin/env node

import { FastMCP } from 'fastmcp'
import { z } from 'zod'
import {
  getUnresolvedAnnotations,
  getPageAnnotations,
  savePageAnnotations,
  clearPageAnnotations,
  getAllStoredUrls,
} from './storage.js'

const mcp = new FastMCP({
  name: 'AgentLens',
  version: '0.1.0',
})

mcp.addTool({
  name: 'get_page_annotations',
  description:
    '获取指定页面的所有未解决标注。返回 JSON 格式的标注数据，包含元素选择器、评论内容、位置坐标等。',
  parameters: z.object({
    url: z.string().describe('目标页面的 URL'),
  }),
  execute: async ({ url }) => {
    const annotations = await getUnresolvedAnnotations(url)

    if (annotations.length === 0) {
      return JSON.stringify({
        url,
        count: 0,
        message: '该页面没有待处理的标注',
        annotations: [],
      })
    }

    return JSON.stringify({
      url,
      count: annotations.length,
      annotations: annotations.map((a) => ({
        id: a.id,
        selector: a.selector,
        comment: a.comment,
        rect: a.rect,
        cssProperties: a.cssProperties,
        hasSnapshot: !!a.snapshot,
        timestamp: new Date(a.timestamp).toISOString(),
      })),
    })
  },
})

mcp.addTool({
  name: 'get_annotation_snapshot',
  description:
    '获取指定标注的视觉快照（Base64 图片数据）。仅当 get_page_annotations 返回 hasSnapshot=true 时调用。',
  parameters: z.object({
    url: z.string().describe('页面 URL'),
    annotationId: z.string().describe('标注 ID'),
  }),
  execute: async ({ url, annotationId }) => {
    const annotations = await getPageAnnotations(url)
    const annotation = annotations.find((a) => a.id === annotationId)

    if (!annotation) {
      return JSON.stringify({ error: '未找到指定标注' })
    }

    if (!annotation.snapshot) {
      return JSON.stringify({ error: '该标注没有视觉快照' })
    }

    return JSON.stringify({
      id: annotation.id,
      url,
      snapshot: annotation.snapshot,
      message: '请解码 Base64 字段以查看图片',
    })
  },
})

mcp.addTool({
  name: 'get_annotations_markdown',
  description: '获取适合 LLM 阅读的 Markdown 格式标注汇总。当 Token 数受限时使用，提供精简信息。',
  parameters: z.object({
    url: z.string().describe('目标页面的 URL'),
  }),
  execute: async ({ url }) => {
    const annotations = await getUnresolvedAnnotations(url)

    if (annotations.length === 0) {
      return `# 页面反馈报告\n\n**URL**: ${url}\n\n该页面没有待处理的反馈标注。`
    }

    const lines: string[] = [
      `# 页面反馈报告`,
      ``,
      `**URL**: ${url}`,
      `**标注数量**: ${annotations.length}`,
      ``,
      `---`,
      ``,
    ]

    annotations.forEach((a, index) => {
      lines.push(`## 问题 ${index + 1}`)
      lines.push(``)
      lines.push(`- **元素选择器**: \`${a.selector}\``)
      lines.push(`- **反馈内容**: ${a.comment}`)
      if (a.rect) {
        lines.push(`- **位置**: (${a.rect.x}, ${a.rect.y}) 尺寸: ${a.rect.width}×${a.rect.height}`)
      }
      if (a.cssProperties && Object.keys(a.cssProperties).length > 0) {
        lines.push(`- **CSS 属性**:`)
        Object.entries(a.cssProperties).forEach(([prop, value]) => {
          lines.push(`  - \`${prop}\`: ${value}`)
        })
      }
      lines.push(``)
    })

    return lines.join('\n')
  },
})

mcp.addTool({
  name: 'analyze_annotations',
  description: '分析页面标注并自动分类（如 UI/UX, Bug, Feature），按优先级排序。',
  parameters: z.object({
    url: z.string().describe('目标页面的 URL'),
  }),
  execute: async ({ url }) => {
    const annotations = await getUnresolvedAnnotations(url)

    if (annotations.length === 0) {
      return JSON.stringify({
        url,
        count: 0,
        message: '该页面没有待处理的标注',
        analysis: [],
      })
    }

    const categorize = (comment: string) => {
      const lower = comment.toLowerCase()

      if (/bug|错误|崩溃|crash|broken|无法|不能|失败/.test(lower)) {
        return { category: 'bug', priority: 'high' }
      }
      if (/颜色|color|字体|font|大小|size|间距|margin|padding|布局|layout|样式|style/.test(lower)) {
        return { category: 'ui', priority: 'medium' }
      }
      if (/体验|交互|动画|animation|响应|response|慢|slow|难用/.test(lower)) {
        return { category: 'ux', priority: 'medium' }
      }
      if (/添加|新增|希望|建议|需要|want|need|add|feature/.test(lower)) {
        return { category: 'feature', priority: 'low' }
      }

      return { category: 'other', priority: 'low' }
    }

    const analyzed = annotations.map((a) => {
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
      (a, b) =>
        priorityOrder[a.priority as keyof typeof priorityOrder] -
        priorityOrder[b.priority as keyof typeof priorityOrder],
    )

    return JSON.stringify({
      url,
      count: annotations.length,
      analysis: analyzed,
    })
  },
})

mcp.addTool({
  name: 'clear_annotations',
  description: '清空指定页面的所有标注。通常在修复完成后调用。',
  parameters: z.object({
    url: z.string().describe('要清除标注的页面 URL'),
  }),
  execute: async ({ url }) => {
    const current = await getPageAnnotations(url)
    const count = current.length

    if (count === 0) {
      return JSON.stringify({
        url,
        success: true,
        message: '该页面没有标注需要清除',
        cleared: 0,
      })
    }

    await clearPageAnnotations(url)

    return JSON.stringify({
      url,
      success: true,
      message: `已清除 ${count} 条标注`,
      cleared: count,
    })
  },
})

mcp.addTool({
  name: 'resolve_annotation',
  description: '将指定的标注标记为已修复/已解决。在完成代码修改后调用此工具来更新标注状态。',
  parameters: z.object({
    url: z.string().describe('页面 URL'),
    annotationId: z.string().describe('要标记为已解决的标注 ID'),
    resolution: z.string().optional().describe('修复说明，描述如何修复了这个问题'),
  }),
  execute: async ({ url, annotationId, resolution }) => {
    const annotations = await getPageAnnotations(url)
    const annotation = annotations.find((a) => a.id === annotationId)

    if (!annotation) {
      return JSON.stringify({
        success: false,
        error: `未找到标注 ID: ${annotationId}`,
      })
    }

    annotation.resolved = true

    await savePageAnnotations(url, annotations)

    return JSON.stringify({
      success: true,
      message: `标注 "${annotation.comment.slice(0, 30)}..." 已标记为已解决`,
      annotationId,
      resolution: resolution || '已修复',
    })
  },
})

mcp.addTool({
  name: 'resolve_all_annotations',
  description: '将指定页面的所有标注批量标记为已修复。适用于一次性修复多个问题后调用。',
  parameters: z.object({
    url: z.string().describe('页面 URL'),
    resolution: z.string().optional().describe('批量修复说明'),
  }),
  execute: async ({ url, resolution }) => {
    const annotations = await getPageAnnotations(url)
    const unresolvedCount = annotations.filter((a) => !a.resolved).length

    if (unresolvedCount === 0) {
      return JSON.stringify({
        success: true,
        message: '没有待解决的标注',
        resolved: 0,
      })
    }

    annotations.forEach((a) => {
      a.resolved = true
    })

    await savePageAnnotations(url, annotations)

    return JSON.stringify({
      success: true,
      message: `已将 ${unresolvedCount} 条标注标记为已解决`,
      resolved: unresolvedCount,
      resolution: resolution || '批量修复完成',
    })
  },
})

mcp.addTool({
  name: 'fix_page_issues',
  description:
    '自动分析页面中的所有未解决标注，并为 AI 提供详细的修复上下文。它将结合标注列表、视觉快照（如果有）和分类信息。',
  parameters: z.object({
    url: z.string().describe('需要修复的页面 URL'),
    autoMode: z
      .boolean()
      .default(true)
      .describe('是否开启自动分析模式。如果为 true，将聚合所有相关信息供 AI 决策。'),
  }),
  execute: async ({ url }) => {
    const annotations = await getUnresolvedAnnotations(url)

    if (annotations.length === 0) {
      return `页面 ${url} 目前没有发现未解决的标注。`
    }

    const report: string[] = [
      `# 诊断报告: ${url}`,
      `发现 ${annotations.length} 个未解决的问题。`,
      '',
      '---',
      '',
    ]

    for (const [index, a] of annotations.entries()) {
      report.push(`### 问题 ${index + 1}: ${a.comment}`)
      report.push(`- **ID**: \`${a.id}\``)
      report.push(`- **元素**: \`${a.selector}\``)

      if (a.snapshot) {
        report.push(
          `- **视觉上下文**: [已发现截图] (请调用 get_annotation_snapshot 以获取 Base64 图片进一步分析)`,
        )
      }

      if (a.cssProperties && Object.keys(a.cssProperties).length > 0) {
        report.push(`- **关键样式**:`)
        Object.entries(a.cssProperties).forEach(([k, v]) => {
          report.push(`  - \`${k}\`: ${v}`)
        })
      }
      report.push('')
    }

    report.push('---')
    report.push('**后续步骤建议**:')
    report.push('1. 根据选择器定位代码中的相关组件。')
    report.push('2. 如果需要看视觉效果，请调用 `get_annotation_snapshot`。')
    report.push('3. 修复代码后，请调用 `resolve_annotation` 标记该问题已修复。')

    return report.join('\n')
  },
})

mcp.addResource({
  uri: 'agentlens://annotations/list',
  name: 'All Annotation URLs',
  description: '获取所有已存储标注的页面 URL 列表',
  mimeType: 'application/json',
  load: async () => {
    const urls = await getAllStoredUrls()
    return { text: JSON.stringify({ urls, count: urls.length }) }
  },
})

async function main() {
  await mcp.start({
    transportType: 'stdio',
  })

  console.error('[MCP] AgentLens server started with FastMCP')
}

main().catch((error) => {
  console.error('[MCP] Fatal error:', error)
})
