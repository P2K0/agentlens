import React, { useEffect } from 'react'

interface ToastProps {
	message: string
	duration?: number
	onClose: () => void
}

export const Toast: React.FC<ToastProps> = ({ message, duration = 3000, onClose }) => {
	useEffect(() => {
		const timer = setTimeout(onClose, duration)
		return () => clearTimeout(timer)
	}, [duration, onClose])

	return (
		<div
			style={{
				position: 'fixed',
				top: '20px',
				left: '50%',
				transform: 'translateX(-50%)',
				backgroundColor: 'rgba(31, 41, 55, 0.9)',
				color: '#F9FAFB',
				padding: '8px 16px',
				borderRadius: '9999px',
				zIndex: 2147483647,
				fontSize: '14px',
				fontWeight: 500,
				boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
				pointerEvents: 'none',
				whiteSpace: 'nowrap',
				display: 'flex',
				alignItems: 'center',
				gap: '8px',
				backdropFilter: 'blur(4px)',
				border: '1px solid rgba(255, 255, 255, 0.1)',
			}}
		>
			<span
				style={{
					display: 'inline-block',
					width: '8px',
					height: '8px',
					backgroundColor: '#10B981',
					borderRadius: '50%',
				}}
			/>
			{message}
		</div>
	)
}
