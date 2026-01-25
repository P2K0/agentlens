<div align="center">
  <img src="packages/extension/public/logo.svg" width="160" height="160" alt="AgentLens Logo" />
  <h1>AgentLens</h1>
  <p><strong>AI 的眼睛，开发者的双手。</strong></p>

  <p>
    <a>中文</a> | [<a href="./README.md">English</a>]
  </p>

  <p>
    <img src="https://img.shields.io/github/license/p2k0/agentlens?style=for-the-badge&logo=mit&color=6366f1" alt="License" />
    <img src="https://img.shields.io/node/v/@p2k0/agentlens?style=for-the-badge&logo=node.js&color=06b6d4" alt="Node Version" />
    <img src="https://img.shields.io/github/stars/p2k0/agentlens?style=for-the-badge&logo=github&color=8b5cf6" alt="Stars" />
  </p>
  <p>
    <a href="https://agentlens-docs.vercel.app">📚 开发文档</a> &nbsp; | &nbsp;
    <a href="https://agentlens-example.vercel.app">🎮 在线演示</a>
  </p>
</div>

---

## 🌟 什么是 AgentLens?

**AgentLens** 是一个让 AI 开发助手真正“看见”UI 缺陷的工具。
它通过浏览器扩展捕获视觉上下文，并通过 **MCP (Model Context Protocol)** 实时同步给您的 AI (如 Cursor, Claude)，实现 **“所圈即修”** 的工作流。

---

## 🚀 快速开始 (1分钟)

无需本地编译，直接使用：

### 1. 安装扩展

- 下载本仓库，在 Chrome `chrome://extensions` (开发者模式) 加载 `packages/extension/dist` 目录。

### 2. 配置 AI (MCP)

在您的 **Claude Desktop** 或 **Cursor** 配置中添加：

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

---

## 🎮 视觉靶场 (Playground)

我们在项目中内置了一个 **视觉靶场** (`apps/example`)，您可以直接运行它来体验完整的 AgentLens + MCP 工作流：

1. **启动靶场**:
   在项目根目录运行：

   ```bash
   pnpm dev
   ```

   访问在线演示 [https://agentlens-example.vercel.app](https://agentlens-example.vercel.app) 或本地 [http://localhost:3000](http://localhost:3000)，您会看到一个包含预设 UI 问题的演示页面。

2. **开始试炼**:
   - 确保您的 AI 编辑器 (Cursor/Claude) 已配置 MCP。
   - 限制 Playground 页面，打开 AgentLens 扩展。
   - 圈选页面上的任意元素并添加评论（例如“这个按钮颜色不对”）。
   - 回到编辑器，向 AI 发送指令：**“修复我刚刚在页面上标注的问题”**。
   - 见证 AI 自动读取视觉上下文并精准修复代码的魔法！

---

## ✨ 核心特性

- 🎯 **直观标注**: 像在 Figma 上评论一样圈选 UI 问题。
- 🤖 **原生 MCP**: 与 AI 助手无缝同步，无需手动复制粘贴。
- 📸 **视觉增强**: AI 能直接看到问题发生时的 DOM 和快照。
- ⚡ **自动修复**: AI 自动定位源码并生成修复 PR。

---

## 📂 开发指南 (贡献)

如果您想在本地运行完整环境或进行二次开发：

```bash
pnpm install
pnpm run dev
```

---

## 📄 许可证

本项目基于 [Apache License 2.0](LICENSE) 许可。

---
