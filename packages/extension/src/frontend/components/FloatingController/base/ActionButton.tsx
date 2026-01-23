import React from 'react'
import Icon, { IconType } from './Icon'

interface ActionButtonProps {
    icon: IconType
    label: string
    onClick: () => void
    active?: boolean
    badge?: number | string
    title?: string
}

const ActionButton: React.FC<ActionButtonProps> = ({
    icon,
    label,
    onClick,
    active = false,
    badge,
    title,
}) => {
    return (
        <button
            className={`ag-panel-action-item ${active ? 'ag-panel-action-item--active' : ''}`}
            onClick={onClick}
            title={title || label}
        >
            <Icon name={icon} />
            <span>{label}</span>
            {badge !== undefined && (
                <span className="ag-badge" style={{ marginLeft: 'auto' }}>
                    {badge}
                </span>
            )}
        </button>
    )
}

export default ActionButton
