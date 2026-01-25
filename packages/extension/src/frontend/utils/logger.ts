import { DEFAULT_SETTINGS, STORAGE_KEY_SETTINGS, LogLevel } from '@/shared/constants'
import type { SettingsConfig } from '@/frontend/types'

const LEVEL_WEIGHT: Record<LogLevel, number> = {
	[LogLevel.ALL]: -1,
	[LogLevel.DEBUG]: 0,
	[LogLevel.INFO]: 1,
	[LogLevel.MCP]: 1.5,
	[LogLevel.WARN]: 2,
	[LogLevel.ERROR]: 3,
	[LogLevel.NONE]: 4,
}

class LoggerService {
	private currentLevel: LogLevel = DEFAULT_SETTINGS.logLevel

	constructor() {
		chrome.storage.sync.get([STORAGE_KEY_SETTINGS], (result) => {
			const config = result[STORAGE_KEY_SETTINGS] as SettingsConfig
			if (config?.logLevel) {
				this.currentLevel = config.logLevel
			}
		})

		chrome.storage.onChanged.addListener((changes, areaName) => {
			if (areaName === 'sync' && changes[STORAGE_KEY_SETTINGS]) {
				const newConfig = changes[STORAGE_KEY_SETTINGS].newValue as SettingsConfig
				if (newConfig?.logLevel) {
					this.currentLevel = newConfig.logLevel
				}
			}
		})
	}

	private shouldLog(level: LogLevel): boolean {
		return LEVEL_WEIGHT[level] >= LEVEL_WEIGHT[this.currentLevel]
	}

	private getStyles(level: LogLevel): string[] {
		const baseStyle = 'padding: 2px 4px; border-radius: 3px; font-weight: bold; color: white;'
		const colors = {
			[LogLevel.DEBUG]: '#666',
			[LogLevel.INFO]: '#007AFF',
			[LogLevel.MCP]: '#A855F7',
			[LogLevel.WARN]: '#FF9500',
			[LogLevel.ERROR]: '#FF3B30',
			[LogLevel.ALL]: '#4CD964',
			[LogLevel.NONE]: '#000',
		}

		return [
			`background: ${colors[level] || colors[LogLevel.INFO]}; ${baseStyle}`,
			'color: inherit; background: transparent; font-weight: normal;',
		]
	}

	private getTimestamp(): string {
		const now = new Date()
		const iso = now.toISOString()
		const date = iso.split('T')[0]
		const time = iso.split('T')[1].slice(0, -1)
		return `${date} ${time}`
	}

	private formatMessage(level: LogLevel, ...args: unknown[]) {
		const styles = this.getStyles(level)
		console.log(
			`%c[${this.getTimestamp()}]%c %cAgentLens%c %c${level.toUpperCase()}%c`,
			'color: #06b6d4;',
			'',
			styles[0],
			'',
			`color: ${this.getLevelColor(level)}; font-weight: bold; border: 1px solid ${this.getLevelColor(level)}; padding: 0 4px; border-radius: 2px;`,
			'',
			...args,
		)
	}

	private getLevelColor(level: LogLevel): string {
		const colors = {
			[LogLevel.DEBUG]: '#666',
			[LogLevel.INFO]: '#007AFF',
			[LogLevel.MCP]: '#A855F7',
			[LogLevel.WARN]: '#FF9500',
			[LogLevel.ERROR]: '#FF3B30',
			[LogLevel.ALL]: '#4CD964',
			[LogLevel.NONE]: '#000',
		}
		return colors[level] || '#007AFF'
	}

	all(...args: unknown[]) {
		if (this.shouldLog(LogLevel.ALL)) {
			this.formatMessage(LogLevel.ALL, ...args)
		}
	}

	mcp(...args: unknown[]) {
		if (this.shouldLog(LogLevel.MCP)) {
			this.formatMessage(LogLevel.MCP, ...args)
		}
	}

	debug(...args: unknown[]) {
		if (this.shouldLog(LogLevel.DEBUG)) {
			this.formatMessage(LogLevel.DEBUG, ...args)
		}
	}

	log(...args: unknown[]) {
		this.info(...args)
	}

	info(...args: unknown[]) {
		if (this.shouldLog(LogLevel.INFO)) {
			this.formatMessage(LogLevel.INFO, ...args)
		}
	}

	warn(...args: unknown[]) {
		if (this.shouldLog(LogLevel.WARN)) {
			this.formatMessage(LogLevel.WARN, ...args)
		}
	}

	error(...args: unknown[]) {
		if (this.shouldLog(LogLevel.ERROR)) {
			this.formatMessage(LogLevel.ERROR, ...args)
		}
	}
}

export const logger = new LoggerService()
