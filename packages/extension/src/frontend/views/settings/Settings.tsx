import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { DEFAULT_SETTINGS, STORAGE_KEY_SETTINGS, LogLevel, Language } from '@/shared/constants'
import { Logo } from '@/frontend/assets/Logo'
import { useI18n } from '@/frontend/hooks/useI18n'
import type { SettingsConfig } from '@/frontend/types'

interface McpStatus {
	online: boolean
	latency: number | null
}

type TabId = 'general' | 'interface' | 'data'

const SidebarItem = ({
	id,
	label,
	icon,
	activeTab,
	setActiveTab,
}: {
	id: TabId
	label: string
	icon: string
	activeTab: TabId
	setActiveTab: (id: TabId) => void
}) => (
	<button
		onClick={() => setActiveTab(id)}
		className={`w-full text-left px-3 py-2 rounded-md text-sm font-medium flex items-center gap-3 transition-colors ${
			activeTab === id
				? 'bg-white dark:bg-[#1a1a20] text-primary shadow-sm ring-1 ring-black/5 dark:ring-white/5'
				: 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/5'
		}`}
	>
		<span className={`${icon} text-lg opacity-80`} />
		{label}
	</button>
)

const Settings: React.FC = () => {
	// ... (state logic unchanged)
	const [config, setConfig] = useState<SettingsConfig>(DEFAULT_SETTINGS)
	const [originalConfig, setOriginalConfig] = useState<SettingsConfig>(DEFAULT_SETTINGS)
	const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle')
	const [activeTab, setActiveTab] = useState<TabId>('general')
	const [mcpStatus, setMcpStatus] = useState<McpStatus>({ online: false, latency: null })
	const [storageUsed, setStorageUsed] = useState<string>('0 B')
	const [extensionVersion, setExtensionVersion] = useState<string>('0.0.0')
	const [previewData, setPreviewData] = useState<string>('')

	const t = useI18n(config.language)
	const hasChanges = useMemo(() => JSON.stringify(config) !== JSON.stringify(originalConfig), [config, originalConfig])

	// ... (helpers unchanged)
	const cleanDataForPreview = (data: unknown): unknown => {
		if (Array.isArray(data)) return data.map(cleanDataForPreview)
		if (typeof data === 'object' && data !== null) {
			const cleaned: Record<string, unknown> = {}
			for (const key in data) {
				const value = (data as Record<string, unknown>)[key]
				if (typeof value === 'string' && value.length > 200) {
					cleaned[key] = `[${value.substring(0, 30)}... truncated]`
				} else {
					cleaned[key] = cleanDataForPreview(value)
				}
			}
			return cleaned
		}
		return data
	}

	useEffect(() => {
		chrome.storage.sync.get([STORAGE_KEY_SETTINGS], (result) => {
			const storedConfig = result[STORAGE_KEY_SETTINGS]
			const mergedConfig = { ...DEFAULT_SETTINGS, ...storedConfig }
			setConfig(mergedConfig)
			setOriginalConfig(mergedConfig)
		})

		chrome.storage.local.getBytesInUse(null, (bytes) => {
			setStorageUsed(formatBytes(bytes))
		})

		chrome.storage.local.get(null, (data) => {
			setPreviewData(JSON.stringify(cleanDataForPreview(data), null, 2))
		})

		const manifest = chrome.runtime.getManifest()
		setExtensionVersion(manifest.version)

		checkMcpStatus()
	}, [])

	const formatBytes = (bytes: number): string => {
		if (bytes === 0) return '0 B'
		const k = 1024
		const sizes = ['B', 'KB', 'MB', 'GB']
		const i = Math.floor(Math.log(bytes) / Math.log(k))
		return Number.parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
	}

	const checkMcpStatus = async () => {
		const startTime = Date.now()
		try {
			const response = await fetch(`http://127.0.0.1:${config.serverPort}/agentlens/api/v1/health`, {
				method: 'GET',
				signal: AbortSignal.timeout(3000),
			})
			if (response.ok) {
				setMcpStatus({ online: true, latency: Date.now() - startTime })
			} else {
				setMcpStatus({ online: false, latency: null })
			}
		} catch {
			setMcpStatus({ online: false, latency: null })
		}
	}

	const handleSave = useCallback(() => {
		setSaveStatus('saving')
		chrome.storage.sync.set({ [STORAGE_KEY_SETTINGS]: config }, () => {
			setOriginalConfig(config)
			setSaveStatus('saved')
			setTimeout(() => setSaveStatus('idle'), 2000)
		})
	}, [config])

	const handleReset = useCallback(() => {
		if (confirm(t.resetConfirm)) {
			setConfig(DEFAULT_SETTINGS)
			chrome.storage.sync.set({ [STORAGE_KEY_SETTINGS]: DEFAULT_SETTINGS }, () => {
				setOriginalConfig(DEFAULT_SETTINGS)
				setSaveStatus('saved')
				setTimeout(() => setSaveStatus('idle'), 2000)
			})
		}
	}, [t.resetConfirm])

	const handleClearData = useCallback(() => {
		if (confirm(t.resetConfirm)) {
			chrome.storage.local.clear(() => {
				setStorageUsed('0 B')
				setPreviewData('{}')
			})
		}
	}, [t.resetConfirm])

	const handleExportJson = useCallback(() => {
		chrome.storage.local.get(null, (data) => {
			const jsonStr = JSON.stringify(data, null, 2)
			const blob = new Blob([jsonStr], { type: 'application/json' })
			const url = URL.createObjectURL(blob)
			const a = document.createElement('a')
			a.href = url
			a.download = `agentlens-data-${new Date().toISOString().split('T')[0]}.json`
			a.click()
			URL.revokeObjectURL(url)
		})
	}, [])

	return (
		<div className="flex h-screen bg-white dark:bg-[#141419] font-sans text-slate-900 dark:text-slate-100 overflow-hidden transition-colors duration-300">
			<aside className="w-64 border-r border-slate-200 dark:border-white/5 flex flex-col bg-[#f6f6f7] dark:bg-[#101014]">
				<div className="p-6 pb-4 flex items-center gap-2">
					<Logo className="w-6 h-6" />
					<span className="font-semibold tracking-tight text-slate-900 dark:text-slate-100">AgentLens</span>
				</div>
				<nav className="flex-1 px-4 space-y-1">
					<SidebarItem
						id="general"
						label={t.serverSection}
						icon="i-lucide-server"
						activeTab={activeTab}
						setActiveTab={setActiveTab}
					/>
					<SidebarItem
						id="interface"
						label={t.interfaceSection}
						icon="i-lucide-layout"
						activeTab={activeTab}
						setActiveTab={setActiveTab}
					/>
					<SidebarItem
						id="data"
						label={t.dataSection}
						icon="i-lucide-database"
						activeTab={activeTab}
						setActiveTab={setActiveTab}
					/>
				</nav>
				<div className="p-6 border-t border-slate-200 dark:border-white/5">
					<div className="text-xs text-slate-400 font-mono">v{extensionVersion}</div>
				</div>
			</aside>

			<div className="flex-1 flex flex-col min-w-0 bg-white dark:bg-[#141419]">
				<header className="h-16 border-b border-gray-100 dark:border-white/5 flex items-center justify-between px-8 bg-white/80 dark:bg-[#141419]/80 backdrop-blur-md sticky top-0 z-10 transition-colors duration-300">
					<h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
						{activeTab === 'general' && t.serverSection}
						{activeTab === 'interface' && t.interfaceSection}
						{activeTab === 'data' && t.dataSection}
					</h2>
					<div className="flex items-center gap-3">
						{hasChanges && (
							<>
								<button
									onClick={() => setConfig(originalConfig)}
									className="text-sm font-medium text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
								>
									{t.dismissBtn}
								</button>
								<button
									onClick={handleSave}
									disabled={saveStatus === 'saving'}
									className="px-4 py-1.5 bg-primary text-white text-sm font-medium rounded-full hover:bg-primary/90 transition-colors shadow-sm disabled:opacity-50"
								>
									{saveStatus === 'saving' ? 'Saving...' : t.saveBtn}
								</button>
							</>
						)}
					</div>
				</header>

				<div className="flex-1 overflow-y-auto px-8 py-8">
					<div className="max-w-2xl space-y-10">
						{activeTab === 'general' && (
							<div className="space-y-8">
								<div className="grid gap-2">
									<label htmlFor="server-port" className="text-sm font-medium text-slate-900 dark:text-slate-200">
										{t.portLabel}
									</label>
									<input
										id="server-port"
										type="number"
										value={config.serverPort}
										onChange={(e) => setConfig({ ...config, serverPort: Number(e.target.value) })}
										className="border border-slate-300 dark:border-[#3c3c40] bg-white dark:bg-[#161618] rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-full max-w-xs text-slate-900 dark:text-slate-100"
										placeholder="6100"
									/>
									<p className="text-xs text-slate-500 dark:text-slate-400">Local Sidecar Port (Default: 6100)</p>
								</div>

								<div className="grid gap-2">
									<label className="text-sm font-medium text-slate-900 dark:text-slate-200">{t.statusLabel}</label>
									<div className="flex items-center gap-3 p-3 border border-slate-200 dark:border-[#2e2e32] rounded-md bg-[#f6f6f7] dark:bg-[#161618] w-full max-w-sm">
										<div className={`w-2.5 h-2.5 rounded-full ${mcpStatus.online ? 'bg-green-500' : 'bg-red-500'}`} />
										<span className="text-sm font-medium flex-1 text-slate-700 dark:text-slate-300">
											{mcpStatus.online ? t.statusConnected : t.statusError}
										</span>
										{mcpStatus.latency && (
											<span className="text-xs font-mono text-slate-400">{mcpStatus.latency}ms</span>
										)}
										<button
											onClick={checkMcpStatus}
											className="p-1 hover:bg-slate-200 dark:hover:bg-[#2e2e32] rounded transition-colors text-slate-500"
											title={t.checkBtn}
										>
											<span className="i-lucide-rotate-cw text-sm" />
										</button>
									</div>
								</div>

								<div className="pt-8 border-t border-slate-200 dark:border-[#2e2e32]">
									<button
										onClick={handleReset}
										className="text-sm text-red-500 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300 transition-colors font-medium"
									>
										{t.resetBtn}
									</button>
								</div>
							</div>
						)}

						{activeTab === 'interface' && (
							<div className="space-y-8">
								<div className="grid gap-2">
									<label htmlFor="log-level" className="text-sm font-medium text-slate-900 dark:text-slate-200">
										{t.logsLabel}
									</label>
									<div className="relative w-full max-w-xs">
										<select
											id="log-level"
											value={config.logLevel}
											onChange={(e) => setConfig({ ...config, logLevel: Number(e.target.value) as LogLevel })}
											className="appearance-none border border-slate-300 dark:border-[#3c3c40] bg-white dark:bg-[#161618] rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-full cursor-pointer text-slate-900 dark:text-slate-100 pr-8"
										>
											{[LogLevel.NONE, LogLevel.DEBUG, LogLevel.INFO, LogLevel.WARN, LogLevel.ERROR].map((l) => (
												<option key={l} value={l}>
													{l === LogLevel.NONE && t.logsNone}
													{l === LogLevel.DEBUG && t.logsVerbose}
													{l === LogLevel.INFO && t.logsInfo}
													{l === LogLevel.WARN && t.logsWarn}
													{l === LogLevel.ERROR && t.logsError}
												</option>
											))}
										</select>
										<div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
											<span className="i-lucide-chevron-down text-sm" />
										</div>
									</div>
									<p className="text-xs text-slate-500 dark:text-slate-400">Control console output verbosity.</p>
								</div>

								<div className="flex items-center justify-between max-w-xs">
									<div>
										<div className="text-sm font-medium text-slate-900 dark:text-slate-200">{t.autoReconnect}</div>
										<div className="text-xs text-slate-500 mt-1 dark:text-slate-400">{t.autoReconnectDesc}</div>
									</div>
									<button
										role="switch"
										aria-checked={config.autoReconnect}
										onClick={() => setConfig({ ...config, autoReconnect: !config.autoReconnect })}
										className={`w-11 h-6 rounded-full transition-colors relative focus:outline-none focus:ring-2 focus:ring-primary/50 ${
											config.autoReconnect ? 'bg-primary' : 'bg-slate-200 dark:bg-[#3c3c40]'
										}`}
									>
										<span
											className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform shadow-sm ${
												config.autoReconnect ? 'translate-x-5' : 'translate-x-0'
											}`}
										/>
									</button>
								</div>

								<div className="grid gap-2">
									<label htmlFor="language-select" className="text-sm font-medium text-slate-900 dark:text-slate-200">
										Language
									</label>
									<div className="relative w-full max-w-xs">
										<select
											id="language-select"
											value={config.language}
											onChange={(e) => setConfig({ ...config, language: e.target.value as Language })}
											className="appearance-none border border-slate-300 dark:border-[#3c3c40] bg-white dark:bg-[#161618] rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all w-full cursor-pointer text-slate-900 dark:text-slate-100 pr-8"
										>
											<option value={Language.ZH}>简体中文</option>
											<option value={Language.EN}>English</option>
										</select>
										<div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
											<span className="i-lucide-chevron-down text-sm" />
										</div>
									</div>
									<p className="text-xs text-slate-500 dark:text-slate-400">Select interface language.</p>
								</div>
							</div>
						)}

						{activeTab === 'data' && (
							<div className="space-y-6">
								<div className="flex items-center justify-between">
									<div>
										<div className="text-sm font-medium text-slate-900 dark:text-slate-200">{t.storageUsed}</div>
										<div className="text-2xl font-mono mt-1 text-slate-700 dark:text-slate-300">{storageUsed}</div>
									</div>
									<div className="flex gap-2">
										<button
											onClick={handleExportJson}
											className="px-3 py-1.5 border border-slate-300 dark:border-[#3c3c40] rounded-md text-sm font-medium hover:bg-slate-50 dark:hover:bg-[#2e2e32] transition-colors text-slate-700 dark:text-slate-300 bg-white dark:bg-[#161618]"
										>
											{t.exportJson}
										</button>
										<button
											onClick={handleClearData}
											className="px-3 py-1.5 border border-red-200 dark:border-red-900/30 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/10 rounded-md text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
										>
											{t.clearData}
										</button>
									</div>
								</div>

								<div className="border border-slate-200 dark:border-[#2e2e32] rounded-lg overflow-hidden">
									<div className="bg-[#f6f6f7] dark:bg-[#161618] border-b border-slate-200 dark:border-[#2e2e32] px-4 py-2 text-xs font-mono text-slate-500 dark:text-slate-400">
										chrome.storage.local
									</div>
									<div className="bg-white dark:bg-[#1b1b1f] p-4 max-h-[500px] overflow-auto custom-scrollbar">
										<pre className="text-xs font-mono leading-relaxed text-slate-600 dark:text-slate-400 whitespace-pre-wrap break-all">
											{previewData}
										</pre>
									</div>
								</div>
							</div>
						)}
					</div>
				</div>
			</div>
		</div>
	)
}

export default Settings
