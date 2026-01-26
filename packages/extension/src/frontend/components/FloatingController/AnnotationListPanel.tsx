import React, { useState, useRef, useEffect } from 'react'
import type { Annotation } from '@/frontend/types'
import type { I18nType } from '@/frontend/types/i18n'
import { AnnotationStatus, UI_IDS, UI_CLASSES } from '@/shared/constants'
import { CloseIcon } from '@/frontend/assets/Icons'
import { logger } from '@/frontend/utils/logger'

interface AnnotationListPanelProps {
	isOpen: boolean
	annotations: Annotation[]
	onClose: () => void
	onUpdate: (id: string, updates: Partial<Annotation>) => void
	onRemove: (id: string) => void
	t: I18nType['listPanel']
}

const AnnotationListPanel: React.FC<AnnotationListPanelProps> = ({
	isOpen,
	annotations,
	onClose,
	onUpdate,
	onRemove,
	t,
}) => {
	const [editingId, setEditingId] = useState<string | null>(null)
	const [editComment, setEditComment] = useState('')
	const [position, setPosition] = useState({ x: 0, y: 0 })
	const [isDragging, setIsDragging] = useState(false)
	const dragStartRef = useRef({ x: 0, y: 0 })
	const initialPosRef = useRef({ x: 0, y: 0 })
	const panelRef = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (isOpen) {
			setPosition({ x: 0, y: 0 })
		}
	}, [isOpen])

	if (!isOpen) return null

	const handlePointerDown = (e: React.PointerEvent) => {
		if ((e.target as HTMLElement).closest('.ag-icon-btn')) return

		e.stopPropagation()
		const target = e.currentTarget as HTMLElement
		target.setPointerCapture(e.pointerId)

		setIsDragging(true)
		dragStartRef.current = { x: e.clientX, y: e.clientY }
		initialPosRef.current = { ...position }

		const handlePointerMove = (ev: PointerEvent) => {
			const dx = ev.clientX - dragStartRef.current.x
			const dy = ev.clientY - dragStartRef.current.y
			setPosition({
				x: initialPosRef.current.x + dx,
				y: initialPosRef.current.y + dy,
			})
		}

		const handlePointerUp = (ev: PointerEvent) => {
			target.releasePointerCapture(ev.pointerId)
			document.removeEventListener('pointermove', handlePointerMove)
			document.removeEventListener('pointerup', handlePointerUp)
			setIsDragging(false)
		}

		document.addEventListener('pointermove', handlePointerMove)
		document.addEventListener('pointerup', handlePointerUp)
	}

	const handleUpdate = (id: string) => {
		if (editComment.trim()) {
			onUpdate(id, { comment: editComment.trim() })
			setEditingId(null)
		}
	}

	const startEditing = (ann: Annotation) => {
		setEditingId(ann.id)
		setEditComment(ann.comment)
	}

	const confirmFix = (e: React.MouseEvent, id: string) => {
		e.stopPropagation()
		logger.info('User manually confirmed fix via list panel:', id)
		onRemove(id)
	}

	const rejectFix = (e: React.MouseEvent, id: string) => {
		e.stopPropagation()
		logger.info('User rejected fix via list panel:', id)
		onUpdate(id, { status: AnnotationStatus.OPEN, resolved: false })
	}

	return (
		<div
			id={UI_IDS.ANNOTATION_LIST_PANEL}
			ref={panelRef}
			className={`${UI_CLASSES.ANNOTATION_LIST_PANEL} ${isDragging ? 'ag-annotation-list-panel--dragging' : ''}`}
			style={{
				transform: `translate(calc(-50% + ${position.x}px), calc(-50% + ${position.y}px))`,
			}}
		>
			<div className="ag-list-header" onPointerDown={handlePointerDown} style={{ cursor: 'grab' }}>
				<h3 className="ag-list-header__title">
					{t.title} ({annotations.length})
				</h3>
				<button className="ag-icon-btn" onClick={onClose}>
					<CloseIcon className="w-14px h-14px" />
				</button>
			</div>

			<div className="ag-list-content" onPointerDown={(e) => e.stopPropagation()}>
				{annotations.length === 0 ? (
					<div className="ag-empty-state">{t.empty}</div>
				) : (
					annotations.map((ann, index) => (
						<div key={ann.id} className={`ag-list-item ag-list-item--${ann.status || 'open'}`}>
							<div className="ag-item-header">
								<span className="ag-item-index">#{index + 1}</span>
								<span className="ag-item-selector" title={ann.selector}>
									{ann.selector}
								</span>
								<div className="ag-item-meta">
									<span className="ag-item-time">
										{new Date(ann.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
									</span>
									{ann.status === 'verify' && (
										<span className="ag-status-badge ag-status-badge--verify">{t.statusVerify}</span>
									)}
									{ann.status === 'resolved' && (
										<span className="ag-status-badge ag-status-badge--resolved">{t.statusResolved}</span>
									)}
									<button
										className="ag-item-delete-btn"
										onClick={() => {
											logger.info('User deleted annotation via list item:', ann.id)
											onRemove(ann.id)
										}}
										title={t.delete}
									>
										<CloseIcon className="w-10px h-10px" />
									</button>
								</div>
							</div>

							{editingId === ann.id ? (
								<div className="ag-item-edit">
									<textarea
										className="ag-item-edit__textarea"
										value={editComment}
										onChange={(e) => setEditComment(e.target.value)}
										autoFocus
										onKeyDown={(e) => {
											if (e.key === 'Enter' && e.metaKey) handleUpdate(ann.id)
										}}
									/>
									<div className="ag-edit-actions">
										<button className="ag-btn-small" onClick={() => setEditingId(null)}>
											{t.cancel}
										</button>
										<button className="ag-btn-small ag-btn-small--primary" onClick={() => handleUpdate(ann.id)}>
											{t.save}
										</button>
									</div>
								</div>
							) : (
								<>
									<button className="ag-item-comment" onClick={() => startEditing(ann)} title={t.editPlaceholder}>
										{ann.comment}
									</button>
									{ann.status === 'verify' && (
										<div className="ag-verify-box">
											<p>{t.verifyPrompt}</p>
											<div className="ag-verify-actions">
												<button className="ag-btn-small ag-btn-small--success" onClick={(e) => confirmFix(e, ann.id)}>
													{t.confirmFix}
												</button>
												<button className="ag-btn-small ag-btn-small--danger" onClick={(e) => rejectFix(e, ann.id)}>
													{t.rejectFix}
												</button>
											</div>
										</div>
									)}
								</>
							)}
						</div>
					))
				)}
			</div>
		</div>
	)
}

export default AnnotationListPanel
