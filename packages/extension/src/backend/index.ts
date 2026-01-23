chrome.runtime.onMessage.addListener((message) => {
  if (message.type === 'EXPORT_MARKDOWN') {
    console.log('[AgentLens] 导出')
  }
})
