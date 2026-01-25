# AgentLens MCP Server

## AI 视觉感知的本地桥梁

AgentLens MCP Server 是连接您的 AI 助手 (Cursor, Claude Desktop, Windsurf 等) 与 AgentLens 浏览器扩展的本地桥梁。它让您的 AI 能够“看见”浏览器中标记的视觉反馈、Bug 报告和 DOM 元素。

## 功能特性

- **视觉上下文**: 检索与特定 DOM 元素关联的标注、评论和 Bug 报告。
- **快照**: 访问所报告问题的视觉快照（截图）。
- **问题管理**: 直接从您的 IDE/AI 对话中将问题标记为已解决。
- **智能分析**: 自动将反馈分类为 Bug、UI/UX 问题或功能请求。

### 方法 1: 快速开始 (推荐)

如果您有 Node.js，可以直接使用 `npx` 运行（需要包已发布到 NPM）：

```json
{
	"mcpServers": {
		"agentlens": {
			"command": "npx",
			"args": ["-y", "@p2k0/agentlens-mcp"]
		}
	}
}
```

### 方法 2: 手动安装 (Zip/离线)

1. **下载**: 从 [GitHub Releases](https://github.com/p2k0/agentlens/releases) 获取 `mcp-release.zip`。
2. **解压**: 解压到本地目录 (例如 `~/agentlens-mcp`)。
3. **安装依赖**:
   ```bash
   cd ~/agentlens-mcp
   npm install --production
   ```
4. **配置**:

```json
{
	"mcpServers": {
		"agentlens": {
			"command": "node",
			"args": ["/absolute/path/to/agentlens-mcp/dist/index.js"]
		}
	}
}
```

## 可用工具 (Tools)

AgentLens MCP 提供以下工具供 AI 检索页面上下文并管理标注：

| 工具名称 (Tool Name)       | 描述 (Description)                                                             | 参数 (Parameters)                                                       |
| -------------------------- | ------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `get_page_annotations`     | 检索某个 URL 的所有未解决标注。返回结构化 JSON。                               | `url`: 页面 URL                                                         |
| `get_annotation_snapshot`  | 获取特定标注的视觉快照（Base64 图片）。                                        | `url`: 页面 URL<br>`annotationId`: 标注 ID                              |
| `get_annotations_markdown` | 获取标注的 Token 高效 Markdown 摘要（针对 LLM 上下文优化）。                   | `url`: 页面 URL                                                         |
| `analyze_annotations`      | 智能分析，将问题分类（Bug/UI/UX/Feature）并按优先级排序。                      | `url`: 页面 URL                                                         |
| `fix_page_issues`          | **核心诊断工具**：生成包含视觉上下文、CSS 样式和快照的综合报告，指导 AI 修复。 | `url`: 页面 URL, `autoMode`: 启用自动分析 (默认: true)                  |
| `resolve_annotation`       | 将特定标注标记为已解决/已修复。                                                | `url`: 页面 URL, `annotationId`: 标注 ID, `resolution`: 修复说明 (可选) |
| `resolve_all_annotations`  | 批量将页面上的 _所有_ 未解决标注标记为已解决。                                 | `url`: 页面 URL, `resolution`: 批量修复说明 (可选)                      |
| `clear_annotations`        | 永久删除页面及其所有标注记录（谨慎使用）。                                     | `url`: 页面 URL                                                         |

## 资源 (Resources)

- `agentlens://annotations/list`: 返回已存储标注的所有 URL 的 JSON 列表。
- `agentlens://server/status`: 获取 Sidecar 服务运行状态 (PID, 端口等)。
- `agentlens://store/raw`: 获取完整的原始 annotations.json 数据。
