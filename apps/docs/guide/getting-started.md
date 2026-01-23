# 快速开始

只需两步，即可让您的 AI 助手拥有视觉感知能力。

## 1. 安装浏览器扩展

目前 AgentLens 扩展建议通过开发者模式手动加载：

1.  **下载/克隆仓库**：获取本项目源码。
2.  **打开扩展管理**：在 Chrome 地址栏访问 `chrome://extensions`。
3.  **开启开发者模式**：点击右上角的开关。
4.  **加载扩展**：点击“加载已解压的扩展程序”，选择项目中的 `packages/extension/dist` 文件夹。
5.  **固定图标**：安装后建议在浏览器右上角将 AgentLens 图标**固定 (Pin)**，点击图标即可在任意网页唤起标注工具栏。

## 2. 配置 AI 助手 (MCP)

您不需要克隆或构建本项目。直接在您的 AI 助手（如 Claude Desktop 或 Cursor）配置中添加以下配置即可：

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

## 🛠️ 本地开发 (针对贡献者)

如果您想修改 AgentLens 的源码或添加新功能：

1. **克隆仓库**: `git clone https://github.com/p2k0/agent-lens.git`
2. **安装依赖**: `pnpm install`
3. **构建全部**: `pnpm run build`
4. **启动开发模式**: `pnpm run dev`
