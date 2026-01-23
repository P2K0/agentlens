import React from 'react'
import ActionButton from './base/ActionButton'
import Icon from './base/Icon'

interface ControlPanelProps {
    isOpen: boolean
    isInspecting: boolean
    annotationCount: number
    onToggleInspector: () => void
    onExportMarkdown: () => void
    onClearAll: () => void
    onOpenList: () => void
    onClose: () => void
}

const ControlPanel: React.FC<ControlPanelProps> = ({
    isOpen,
    isInspecting,
    annotationCount,
    onToggleInspector,
    onExportMarkdown,
    onClearAll,
    onOpenList,
}) => {
    return (
        <div className={`ag-control-panel ${isOpen ? 'ag-control-panel--open' : ''}`}>
            <div className="ag-panel-header">
                <div className="ag-panel-title">
                    <Icon name="logo" className="ag-panel-logo" />
                    <span>AgentLens</span>
                </div>
            </div>
            <div className="ag-panel-action-list">
                <ActionButton
                    icon="inspect"
                    label="标注"
                    active={isInspecting}
                    onClick={onToggleInspector}
                    title="开启元素选择模式"
                />
                <ActionButton
                    icon="list"
                    label="列表"
                    badge={annotationCount > 0 ? annotationCount : undefined}
                    onClick={onOpenList}
                    title="查看所有标注详情"
                />
                <ActionButton
                    icon="export"
                    label="导出"
                    onClick={onExportMarkdown}
                    title="导出为 Markdown 并复制到剪贴板"
                />
                <ActionButton
                    icon="clear"
                    label="清空"
                    onClick={onClearAll}
                    title="清除所有标注"
                />
            </div>
        </div>
    )
}

export default ControlPanel
