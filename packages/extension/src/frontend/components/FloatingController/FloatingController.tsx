import React, { useRef, useState } from 'react'
import { useClickAway } from 'ahooks'
import TriggerButton from './TriggerButton'
import ControlPanel from './ControlPanel'
import AnnotationListPanel from './AnnotationListPanel'
import { logger } from '@/frontend/utils/logger'
import type { Annotation, ServerStatus } from '@/frontend/types'
import { ConnectionStatus } from '@/frontend/types'
import { useDraggable } from '@/frontend/hooks/useDraggable'
import { useExport } from '@/frontend/hooks/useExport'
import { FLOATING_CONTROLLER_CONFIG, ExtensionEvents, Z_INDEX, UI_CLASSES } from '@/shared/constants'
import type { I18nType } from '@/frontend/types/i18n'

interface FloatingControllerProps {
	isVisible: boolean
	isInspecting: boolean
	annotationCount: number
	annotations: Annotation[]
	onToggleInspector: () => void
	onClearAll: () => void
	onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void
	onRemoveAnnotation: (id: string) => void
	serverStatus?: ServerStatus
	t: I18nType
}

const FloatingController: React.FC<FloatingControllerProps> = ({
	isVisible,
	isInspecting,
	annotationCount,
	annotations,
	onToggleInspector,
	onClearAll,
	onUpdateAnnotation,
	onRemoveAnnotation,
	serverStatus,
	t,
}) => {
	const [isOpen, setIsOpen] = useState(false)
	const [isListOpen, setIsListOpen] = useState(false)

	const {
		position,
		setPosition,
		isDragging,
		dragStartPos,
		initialBtnPos,
		winWidth,
		winHeight,
		calculateFinalPosition,
	} = useDraggable({
		buttonSize: FLOATING_CONTROLLER_CONFIG.BUTTON_SIZE,
		padding: FLOATING_CONTROLLER_CONFIG.PADDING,
	})

	const { exportMarkdown } = useExport()

	const buttonRef = useRef<HTMLDivElement>(null)
	const panelRef = useRef<HTMLDivElement>(null)

	const handlePointerMove = (ev: PointerEvent) => {
		const dx = ev.clientX - dragStartPos.current.x
		const dy = ev.clientY - dragStartPos.current.y

		if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
			isDragging.current = true
			if (buttonRef.current) {
				buttonRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
			}
			if (isOpen && panelRef.current) {
				panelRef.current.style.transform = `translate3d(${dx}px, ${dy}px, 0)`
			}
		}
	}

	const handlePointerUp = (ev: PointerEvent) => {
		const target = ev.currentTarget as HTMLElement
		target.releasePointerCapture(ev.pointerId)
		target.removeEventListener('pointermove', handlePointerMove)
		target.removeEventListener('pointerup', handlePointerUp)

		if (buttonRef.current) buttonRef.current.style.transform = ''
		if (panelRef.current) panelRef.current.style.transform = ''

		if (isDragging.current) {
			const dx = ev.clientX - dragStartPos.current.x
			const dy = ev.clientY - dragStartPos.current.y
			const finalPos = calculateFinalPosition(dx, dy)
			logger.debug('Drag ended, new position set:', finalPos)
			setPosition(finalPos)
		} else if (isListOpen) {
			logger.debug('Floating button clicked, closing list panel')
			setIsListOpen(false)
		} else {
			const nextOpen = !isOpen
			logger.debug('Floating button clicked, toggling main menu:', nextOpen ? 'OPEN' : 'CLOSED')
			setIsOpen(nextOpen)
		}
		isDragging.current = false
	}

	const handlePointerDown = (e: React.PointerEvent) => {
		e.stopPropagation()
		e.preventDefault()

		const target = e.currentTarget as HTMLElement
		target.setPointerCapture(e.pointerId)

		isDragging.current = false
		dragStartPos.current = { x: e.clientX, y: e.clientY }
		initialBtnPos.current = { ...position }

		target.addEventListener('pointermove', handlePointerMove)
		target.addEventListener('pointerup', handlePointerUp)
	}

	const handleExportMarkdown = async () => {
		if (annotations.length === 0) {
			alert(t.controlPanel.noAnnotationsToExport)
			return
		}
		const success = await exportMarkdown(annotations)
		if (success) {
			setIsOpen(false)
		}
	}

	const handleToggleInspector = () => {
		onToggleInspector()
		setIsOpen(false)
	}

	const handleClearAll = () => {
		onClearAll()
		setIsOpen(false)
	}

	const handleOpenList = () => {
		logger.info('Opening annotation list panel')
		setIsOpen(false)
		setIsListOpen(true)
	}

	const handleOpenSettings = () => {
		setIsOpen(false)
		chrome.runtime.sendMessage({ type: ExtensionEvents.OPEN_OPTIONS_PAGE })
	}

	useClickAway(
		() => {
			if (isDragging.current) return
			if (isOpen) setIsOpen(false)
		},
		[panelRef, buttonRef],
		['mousedown', 'touchstart'],
	)

	if (!isVisible) return null

	const { x, y } = position
	const showAbove = y > Math.min(250, winHeight / 2)
	const isRightSide = x > winWidth / 2
	const transformStart = showAbove ? 'translateY(10px)' : 'translateY(-10px)'

	const panelStyle: React.CSSProperties = {
		position: 'fixed',
		zIndex: Z_INDEX.MAX,
		left: isRightSide ? 'auto' : `${x}px`,
		right: isRightSide ? `${winWidth - x - FLOATING_CONTROLLER_CONFIG.BUTTON_SIZE}px` : 'auto',
		top: showAbove ? 'auto' : `${y + FLOATING_CONTROLLER_CONFIG.BUTTON_SIZE + FLOATING_CONTROLLER_CONFIG.GAP}px`,
		bottom: showAbove ? `${winHeight - y + FLOATING_CONTROLLER_CONFIG.GAP}px` : 'auto',
		transform: isOpen ? 'none' : transformStart,
		transformOrigin: `${showAbove ? 'bottom' : 'top'} ${isRightSide ? 'right' : 'left'}`,
		width: 'auto',
	}

	return (
		<>
			<div
				ref={buttonRef}
				style={{
					top: y,
					left: x,
					position: 'fixed',
					zIndex: Z_INDEX.MAX,
					pointerEvents: 'auto',
				}}
				onPointerDown={handlePointerDown}
			>
				<TriggerButton isOpen={isOpen || isListOpen} annotationCount={annotationCount} onClick={() => {}} />
			</div>

			<div
				ref={panelRef}
				style={panelStyle}
				className={`${UI_CLASSES.CONTROL_PANEL} ${isOpen ? 'ag-control-panel--open' : ''}`}
			>
				<ControlPanel
					isOpen={isOpen}
					isInspecting={isInspecting}
					annotationCount={annotationCount}
					onToggleInspector={handleToggleInspector}
					onExportMarkdown={handleExportMarkdown}
					onClearAll={handleClearAll}
					onOpenList={handleOpenList}
					onOpenSettings={handleOpenSettings}
					connectionStatus={serverStatus?.online ? ConnectionStatus.Connected : ConnectionStatus.Disconnected}
					serverStatus={serverStatus}
					t={t.controlPanel}
				/>
			</div>

			<AnnotationListPanel
				isOpen={isListOpen}
				annotations={annotations}
				onClose={() => setIsListOpen(false)}
				onUpdate={onUpdateAnnotation}
				onRemove={onRemoveAnnotation}
				t={t.listPanel}
			/>
		</>
	)
}

export default FloatingController
