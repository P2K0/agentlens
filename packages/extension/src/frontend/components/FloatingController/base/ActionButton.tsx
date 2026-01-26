import React from 'react'

interface ActionButtonProps {
	iconClass?: string
	icon?: React.ReactNode
	label: string
	onClick: () => void
	active?: boolean
	badge?: number | string
	onBadgeClick?: () => void
	title?: string
}

const ActionButton: React.FC<ActionButtonProps> = ({
	iconClass,
	icon,
	label,
	onClick,
	active = false,
	badge,
	onBadgeClick,
	title,
}) => {
	const BadgeTag = 'span'

	return (
		<button
			type="button"
			className={`ag-panel-action-item ${active ? 'ag-panel-action-item--active' : ''}`}
			onClick={onClick}
			title={title || label}
		>
			{icon ? (
				<span className="ag-action-icon">{icon}</span>
			) : (
				<span className={`ag-action-icon ${iconClass}`} aria-hidden="true" />
			)}
			<span>{label}</span>
			{badge !== undefined && (
				<BadgeTag
					className="ag-badge"
					onClick={(e: React.MouseEvent<HTMLElement>) => {
						if (onBadgeClick) {
							e.stopPropagation()
							onBadgeClick()
						}
					}}
					title={onBadgeClick ? 'View List' : undefined}
				>
					{badge}
					{onBadgeClick && <span style={{ fontSize: 10, fontWeight: 'bold' }}>›</span>}
				</BadgeTag>
			)}
		</button>
	)
}

export default ActionButton
