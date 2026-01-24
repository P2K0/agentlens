<div align="center">
  <h1>AgentLens MCP Server</h1>
  <p><strong>AI 视觉感知本地桥接器</strong></p>

  <p>
    <strong>中文</strong> | <a href="./README.md">English</a>
  </p>
</div>

AgentLens MCP Server 是一个本地桥梁，旨在连接您的 AI 助手（如 Cursor, Claude Desktop, Windsurf）与 AgentLens 浏览器插件。它让您的 AI 能够“看到”您在浏览器中标记的视觉反馈、Bug 报告和 DOM 元素。

## 主要功能

- **视觉上下文**: 获取与特定 DOM 元素关联的标注、评论和 Bug 报告。
- **视觉快照**: 访问问题区域的截图快照。
- **问题管理**: 直接在 IDE/AI 对话中将问题标记为已解决。
- **智能分析**: 自动将反馈分类为 Bug、UI/UX 问题或功能请求，并按优先级排序。

### 方式一：直接运行 (推荐)

如果您有 Node.js 环境，可以直接使用 `npx` 运行（需等待包发布到 NPM）：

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

### 方式二：手动安装 (离线/本地包)

1. **下载**: 从 [GitHub Releases](https://github.com/p2k0/agentlens/releases) 下载 `mcp-release.zip`。
2. **解压**: 解压到本地目录（例如 `~/agentlens-mcp`）。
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
      "args": ["/绝对路径到/agentlens-mcp/dist/index.js"]
    }
  }
}
```

## 可用工具列表 (Tools)

AgentLens MCP 提供了以下工具供 AI 调用，以获取页面信息和管理标注：

| 工具名称 (Tool)            | 描述 (Description)                                                                             | 参数 (Parameters)                                                           |
| -------------------------- | ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `get_page_annotations`     | 获取指定页面的所有未解决标注。返回 JSON 数据。                                                 | `url`: 目标页面 URL                                                         |
| `get_annotation_snapshot`  | 获取特定标注的视觉快照 (Base64 图片)。                                                         | `url`: 页面 URL<br>`annotationId`: 标注 ID                                  |
| `get_annotations_markdown` | 获取 Token 友好型的 Markdown 格式标注汇总，适合 LLM 阅读。                                     | `url`: 目标页面 URL                                                         |
| `analyze_annotations`      | 智能分析页面标注，自动分类为 Bug/UI/UX/Feature 并按优先级排序。                                | `url`: 目标页面 URL                                                         |
| `fix_page_issues`          | **核心修复工具**: 自动生成包含视觉上下文、CSS 样式和快照信息的详细诊断报告，指导 AI 进行修复。 | `url`: 页面 URL<br>`autoMode`: 是否开启自动分析 (默认为 true)               |
| `resolve_annotation`       | 将特定标注标记为“已解决/已修复”。                                                              | `url`: 页面 URL<br>`annotationId`: 标注 ID<br>`resolution`: 修复说明 (可选) |
| `resolve_all_annotations`  | 批量将页面上的*所有*未解决标注标记为“已解决”。                                                 | `url`: 页面 URL<br>`resolution`: 批量修复说明 (可选)                        |
| `clear_annotations`        | 物理删除指定页面的所有标注记录（不可恢复，慎用）。                                             | `url`: 页面 URL                                                             |

## 资源 (Resources)

- `agentlens://annotations/list`: 返回所有已存储标注的页面 URL 列表 (JSON 格式)。
