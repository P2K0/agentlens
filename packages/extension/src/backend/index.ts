import { ExtensionEvents } from '@/shared/constants'
import { logger } from '@/frontend/utils/logger'

chrome.runtime.onMessage.addListener((message) => {
	logger.info('[AgentLens] Message received', message)

	if (message.type === ExtensionEvents.EXPORT_MARKDOWN) {
		logger.info('[AgentLens] Exporting Markdown')
	}

	if (message.type === ExtensionEvents.OPEN_OPTIONS_PAGE) {
		logger.info('[AgentLens] Attempting to open settings page...')

		chrome.runtime.openOptionsPage(() => {
			if (chrome.runtime.lastError) {
				logger.error('[AgentLens] Failed to open settings page:', chrome.runtime.lastError)
			} else {
				logger.info('[AgentLens] Settings page opened')
			}
		})
	}
})

chrome.commands.onCommand.addListener((command) => {
	if (command === 'reload-extension') {
		logger.info('[AgentLens] Reloading extension...')
		chrome.runtime.reload()
	}
})
