import { ClearIcon, ExportIcon, InspectIcon, SettingsIcon } from '@/frontend/assets/Icons'
import { Logo } from '@/frontend/assets/Logo'
import type { I18nType } from '@/frontend/types/i18n'
import { ConnectionStatus, type ServerStatus } from '@/frontend/types'
import React from 'react'
import ActionButton from './base/ActionButton'

interface ControlPanelProps {
	isOpen: boolean
	isInspecting: boolean
	annotationCount: number
	onToggleInspector: () => void
	onExportMarkdown: () => void
	onClearAll: () => void
	onOpenList: () => void
	onOpenSettings: () => void
	connectionStatus?: ConnectionStatus
	serverStatus?: ServerStatus
	t: I18nType['controlPanel']
}

const ControlPanel: React.FC<ControlPanelProps> = ({
	isOpen,
	isInspecting,
	annotationCount,
	onToggleInspector,
	onExportMarkdown,
	onClearAll,
	onOpenList,
	onOpenSettings,
	connectionStatus,
	serverStatus,
	t,
}) => {
	return (
		<div className={`ag-control-panel ${isOpen ? 'ag-control-panel--open' : ''}`}>
			<div className="ag-panel-header">
				<div className="ag-panel-title">
					<Logo className="ag-panel-logo" />
				</div>
				<div className="ag-status-container">
					<div className={`ag-status-dot ag-status-dot--${connectionStatus || ConnectionStatus.Disconnected}`} />
					<span className="ag-status-text">
						{connectionStatus === ConnectionStatus.Connected
							? t.connected.replace('{port}', String(serverStatus?.port || ''))
							: t.disconnected}
					</span>
				</div>
			</div>
			<div className="ag-panel-action-list">
				<ActionButton
					icon={<InspectIcon />}
					label={t.inspect}
					active={isInspecting}
					onClick={onToggleInspector}
					title={t.tooltipInspect}
					badge={annotationCount > 0 ? annotationCount : undefined}
					onBadgeClick={onOpenList}
				/>

				<ActionButton icon={<ExportIcon />} label={t.export} onClick={onExportMarkdown} title={t.tooltipExport} />
				<ActionButton icon={<ClearIcon />} label={t.clear} onClick={onClearAll} title={t.tooltipClear} />
				<ActionButton icon={<SettingsIcon />} label={t.settings} onClick={onOpenSettings} title={t.tooltipSettings} />
			</div>
		</div>
	)
}

export default ControlPanel
