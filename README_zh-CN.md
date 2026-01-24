<div align="center">
  <img src="packages/extension/public/logo.svg" width="160" height="160" alt="AgentLens Logo" />
  <h1>AgentLens</h1>
  <p><strong>The Eyes of AI, The Hands of Developer.</strong></p>

  <p>
    <strong>中文</strong> | <a href="./README.md">English</a>
  </p>

  <p>
    <img src="https://img.shields.io/github/license/p2k0/agentlens?style=for-the-badge&logo=mit&color=6366f1" alt="License" />
    <img src="https://img.shields.io/node/v/@p2k0/agentlens?style=for-the-badge&logo=node.js&color=06b6d4" alt="Node Version" />
    <img src="https://img.shields.io/github/stars/p2k0/agentlens?style=for-the-badge&logo=github&color=8b5cf6" alt="Stars" />
  </p>
  <p>
    <a href="https://agentlens-docs.vercel.app">📚 在线文档</a> &nbsp; | &nbsp;
    <a href="https://agentlens-example.vercel.app">🎮 在线演示</a>
  </p>
</div>

---

## 🌟 什么是 AgentLens？

**AgentLens** 是一个让 AI 开发助手“看得见”真实 UI 缺陷的工具。
它通过浏览器扩展捕捉视觉上下文，并通过 MCP 协议实时同步给您的 AI (如 Cursor, Claude)，实现“标注即修复”。

---

## � 快速使用 (只需 1 分钟)

无需本地编译，直接开始使用：

### 1. 安装扩展

- 下载本仓库，在 Chrome `chrome://extensions` 中以开发者模式加载 `packages/extension/dist`。

### 2. 配置 AI (MCP)

在 **Claude Desktop** 或 **Cursor** 的设置中添加以下配置：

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

我们在项目中内置了一个**视觉靶场** (`apps/example`)，你可以直接用来体验 AgentLens + MCP 的完整工作流：

1. **启动靶场**：
   在项目根目录运行：

   ```bash
   pnpm dev
   ```

   访问在线演示 [https://agentlens-example.vercel.app](https://agentlens-example.vercel.app) 或本地 [http://localhost:3000](http://localhost:3000)，你将看到一个包含预设 UI 问题的演示页面。

2. **开始试炼**：
   - 确保你的 AI 编辑器 (Cursor/Claude) 已配置好 MCP。
   - 访问靶场页面，打开 AgentLens 扩展。
   - 在页面上圈选任意元素并添加意见（例如：“这个按钮颜色不对”）。
   - 回到编辑器，向 AI 发送指令：**“修复我刚刚在页面上标注的问题”**。
   - 体验 AI 自动读取视觉上下文并准确修复代码的魔法！

---

## ✨ 核心特性

- 🎯 **直观标注**：像在 Figma 中评论一样圈选 UI 问题。
- 🤖 **原生 MCP**：与 AI 助手无缝同步，无需手动复制粘贴。
- 📸 **视觉增强**：AI 能直接看到问题发生时的 DOM 与快照。
- ⚡ **自动修复**：AI 自动定位源码并生成修复 PR。

---

## 📂 开发者指南 (参与贡献)

如果您想在本机运行完整环境或进行二次开发：

```bash
pnpm install
pnpm run build
# 启动 MCP 侧边栏
cd packages/mcp && pnpm run sidecar
```

---

## 📄 开源协议

本项目采用 [Apache License 2.0](LICENSE) 协议。

---
