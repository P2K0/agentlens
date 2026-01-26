import { LogLevel } from '@/constants/index.js'

const LEVEL_WEIGHT: Record<LogLevel, number> = {
	[LogLevel.DEBUG]: 0,
	[LogLevel.INFO]: 1,
	[LogLevel.WARN]: 2,
	[LogLevel.ERROR]: 3,
	[LogLevel.NONE]: 4,
	[LogLevel.MCP]: 5,
}

const COLORS = {
	reset: '\x1b[0m',
	dim: '\x1b[2m',
	bold: '\x1b[1m',
	red: '\x1b[31m',
	green: '\x1b[32m',
	yellow: '\x1b[33m',
	blue: '\x1b[34m',
	magenta: '\x1b[35m',
	cyan: '\x1b[36m',
	gray: '\x1b[90m',
}

class LoggerService {
	private currentLevel: LogLevel = LogLevel.INFO

	constructor() {
		const envLevel = process.env.LOG_LEVEL as LogLevel
		if (envLevel && Object.values(LogLevel).includes(envLevel)) {
			this.currentLevel = envLevel
		}
	}

	setLevel(level: LogLevel) {
		this.currentLevel = level
	}

	private shouldLog(level: LogLevel): boolean {
		return LEVEL_WEIGHT[level] >= LEVEL_WEIGHT[this.currentLevel]
	}

	private getTimestamp(): string {
		const now = new Date()
		const iso = now.toISOString()
		const date = iso.split('T')[0]
		const time = iso.split('T')[1].slice(0, -1)
		return `${date} ${time}`
	}

	private formatAndLog(level: LogLevel, ...args: unknown[]) {
		if (!this.shouldLog(level)) return

		const timestamp = this.getTimestamp()

		let levelColor = COLORS.reset
		const levelLabel = level.toUpperCase().padEnd(5)

		switch (level) {
			case LogLevel.DEBUG:
				levelColor = COLORS.gray
				break
			case LogLevel.INFO:
				levelColor = COLORS.blue
				break
			case LogLevel.MCP:
				levelColor = COLORS.green
				break
			case LogLevel.WARN:
				levelColor = COLORS.yellow
				break
			case LogLevel.ERROR:
				levelColor = COLORS.red
				break
		}

		const timeTag = `${COLORS.cyan}[${timestamp}]${COLORS.reset}`
		const prefix = `${COLORS.magenta}[AgentLens]${COLORS.reset}`
		const levelTag = `${levelColor}[${levelLabel}]${COLORS.reset}`

		console.error(`${timeTag} ${prefix} ${levelTag}`, ...args)
	}

	debug(...args: unknown[]) {
		this.formatAndLog(LogLevel.DEBUG, ...args)
	}

	info(...args: unknown[]) {
		this.formatAndLog(LogLevel.INFO, ...args)
	}

	warn(...args: unknown[]) {
		this.formatAndLog(LogLevel.WARN, ...args)
	}

	error(...args: unknown[]) {
		this.formatAndLog(LogLevel.ERROR, ...args)
	}

	log(...args: unknown[]) {
		this.info(...args)
	}

	mcp(...args: unknown[]) {
		this.formatAndLog(LogLevel.MCP, ...args)
	}
}

export const logger = new LoggerService()
