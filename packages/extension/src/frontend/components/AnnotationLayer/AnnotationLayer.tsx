import React, { useState, useRef, useLayoutEffect } from 'react'
import { useClickAway } from 'ahooks'
import type { Annotation } from '@/frontend/types'
import { AnnotationStatus, Z_INDEX, UI_CLASSES, UI_IDS } from '@/shared/constants'
import en from '@/frontend/locales/en.json'
import { logger } from '@/frontend/utils/logger'

interface AnnotationLayerProps {
	annotations: Annotation[]
	selectedElement: Element | null
	onAddAnnotation: (comment: string) => void
	onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void
	onRemoveAnnotation: (id: string) => void
	onApproveFix: (id: string) => void
	onRejectFix: (id: string, reason?: string) => void
	expandedId: string | null
	setExpandedId: (id: string | null) => void
	onCancelSelect: () => void
	t: typeof en.input
}

const VerifyPanel: React.FC<{
	isRejecting: boolean
	rejectReason: string
	setRejectReason: (s: string) => void
	setIsRejecting: (b: boolean) => void
	onApprove: () => void
	onReject: (reason?: string) => void
	t: typeof en.input
}> = ({ isRejecting, rejectReason, setRejectReason, setIsRejecting, onApprove, onReject, t }) => {
	if (isRejecting) {
		return (
			<>
				<div style={{ fontSize: '12px', color: '#f87171', marginBottom: '4px' }}>{t.verifyReject}</div>
				<textarea
					className="ag-annotation-input__textarea"
					style={{ minHeight: '60px', fontSize: '12px', marginBottom: '8px' }}
					value={rejectReason}
					onChange={(e) => setRejectReason(e.target.value)}
					placeholder={t.rejectReasonPlaceholder}
					autoFocus
					onKeyDown={(e) => {
						if (e.key === 'Enter' && e.metaKey) {
							onReject(rejectReason)
							setIsRejecting(false)
							setRejectReason('')
						}
					}}
				/>
				<div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
					<button
						className="ag-annotation-input__btn-cancel"
						onClick={() => {
							setIsRejecting(false)
							setRejectReason('')
						}}
					>
						{t.cancel}
					</button>
					<button
						className="ag-annotation-input__btn-save"
						onClick={() => {
							onReject(rejectReason)
							setIsRejecting(false)
							setRejectReason('')
						}}
						style={{ background: '#ef4444', border: 'none' }}
					>
						{t.submitFeedback}
					</button>
				</div>
			</>
		)
	}

	return (
		<>
			<div
				style={{
					fontSize: '12px',
					color: '#60a5fa',
					background: 'rgba(96, 165, 250, 0.1)',
					padding: '8px',
					borderRadius: '6px',
					border: '1px solid rgba(96, 165, 250, 0.2)',
				}}
			>
				{t.verifyPrompt}
			</div>
			<div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
				<button
					className="ag-annotation-input__btn-cancel"
					onClick={() => setIsRejecting(true)}
					style={{ borderColor: 'rgba(239, 68, 68, 0.5)', color: '#f87171' }}
				>
					{t.verifyReject}
				</button>
				<button
					className="ag-annotation-input__btn-save"
					onClick={onApprove}
					style={{ background: '#22c55e', border: 'none' }}
				>
					{t.verifyApprove}
				</button>
			</div>
		</>
	)
}
const AnnotationItem: React.FC<{
	ann: Annotation
	index: number
	isExpanded: boolean
	isEditing: boolean
	editComment: string
	setEditComment: (s: string) => void
	onExpand: () => void
	onClose: () => void
	onEnterEdit: () => void
	onCancelEdit: () => void
	onSaveEdit: () => void
	onRemove: () => void
	onApprove: () => void
	onReject: (reason?: string) => void
	t: typeof en.input
}> = ({
	ann,
	index,
	isExpanded,
	isEditing,
	editComment,
	setEditComment,
	onExpand,
	onClose,
	onEnterEdit,
	onCancelEdit,
	onSaveEdit,
	onRemove,
	onApprove,
	onReject,
	t,
}) => {
	const bubbleRef = useRef<HTMLDivElement>(null)
	const panelRef = useRef<HTMLDivElement>(null)
	const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({})
	const [isRejecting, setIsRejecting] = useState(false)
	const [rejectReason, setRejectReason] = useState('')

	useClickAway(
		(e) => {
			if (!isExpanded) return

			const target = e.target as HTMLElement
			if (
				target.classList.contains(UI_CLASSES.CONTROL_PANEL) ||
				target.classList.contains(UI_CLASSES.TRIGGER_BUTTON) ||
				target.id === UI_IDS.ANNOTATION_LIST_PANEL ||
				target.closest(`.${UI_CLASSES.CONTROL_PANEL}`) ||
				target.closest(`.${UI_CLASSES.TRIGGER_BUTTON}`)
			) {
				return
			}
			onClose()
		},
		[bubbleRef, panelRef],
		['mousedown'],
	)

	useLayoutEffect(() => {
		const updatePosition = () => {
			if (!bubbleRef.current) return

			let currentX = 0
			let currentY = 0
			let found = false

			try {
				const target = ann.selector ? document.querySelector(ann.selector) : null
				if (target) {
					const rect = target.getBoundingClientRect()

					currentX = rect.right
					currentY = rect.top

					if (currentX < 0) currentX = 0
					if (currentY < 0) currentY = 0

					bubbleRef.current.style.display = 'block'
					bubbleRef.current.classList.remove('ag-annotation-bubble--ghost')
					bubbleRef.current.classList.add('ag-annotation-bubble--active')
					bubbleRef.current.style.transform = `translate(${currentX - 12}px, ${currentY - 12}px)`
					bubbleRef.current.style.left = '0'
					bubbleRef.current.style.top = '0'
					found = true
				}
			} catch {
				// Ignore invalid selector errors
			}

			if (!found) {
				currentX = ann.rect.x - window.scrollX + ann.rect.width
				currentY = ann.rect.y - window.scrollY
				bubbleRef.current.style.display = 'block'
				bubbleRef.current.style.transform = `translate(${currentX - 12}px, ${currentY - 12}px)`
				bubbleRef.current.style.left = '0'
				bubbleRef.current.style.top = '0'
				bubbleRef.current.classList.remove('ag-annotation-bubble--active')
				bubbleRef.current.classList.add('ag-annotation-bubble--ghost')
			}

			if (isExpanded) {
				const winW = window.innerWidth
				const winH = window.innerHeight
				const PANEL_WIDTH = 320
				const PANEL_HEIGHT = 220

				const style: React.CSSProperties = {
					position: 'absolute',
					margin: 0,
					width: `${PANEL_WIDTH}px`,
					zIndex: 100,
				}

				const spaceRight = winW - currentX
				const spaceLeft = currentX
				const spaceBottom = winH - currentY

				let placeLeft = false

				if (spaceRight < PANEL_WIDTH + 20) {
					if (spaceLeft > spaceRight) {
						placeLeft = true
					}
				}

				if (placeLeft) {
					style.right = '100%'
					style.marginRight = '12px'

					const projectedLeft = currentX - 24 - PANEL_WIDTH
					if (projectedLeft < 10) {
						style.transform = `translateX(${10 - projectedLeft}px)`
					}
				} else {
					style.left = '100%'
					style.marginLeft = '12px'

					const projectedRight = currentX + 24 + PANEL_WIDTH
					if (projectedRight > winW - 10) {
						style.transform = `translateX(${winW - 10 - projectedRight}px)`
					}
				}

				if (spaceBottom < PANEL_HEIGHT + 20) {
					style.bottom = '0'
					style.top = 'auto'

					const projectedTop = currentY + 12 - PANEL_HEIGHT
					if (projectedTop < 10) {
						const existingTransform = style.transform || ''
						style.transform = `${existingTransform} translateY(${10 - projectedTop}px)`
					}
				} else {
					style.top = '0'
					style.marginTop = '0px'
				}

				setPanelStyle(style)
			}
		}

		updatePosition()

		const handleScroll = () => requestAnimationFrame(updatePosition)
		window.addEventListener('scroll', handleScroll, true)
		window.addEventListener('resize', handleScroll)

		return () => {
			window.removeEventListener('scroll', handleScroll, true)
			window.removeEventListener('resize', handleScroll)
		}
	}, [ann.selector, ann.rect, isExpanded])

	return (
		<div
			ref={bubbleRef}
			className="ag-annotation-bubble"
			style={{
				position: 'fixed',
				zIndex: Z_INDEX.HIGH,
			}}
		>
			<button
				className="ag-annotation-bubble__marker"
				onClick={onExpand}
				title={ann.comment}
				onKeyDown={(e) => {
					if (e.key === 'Enter' || e.key === ' ') {
						e.preventDefault()
						onExpand()
					}
				}}
			>
				{index + 1}
			</button>

			{isExpanded && (
				<div ref={panelRef} className="ag-annotation-input" style={panelStyle}>
					<div className="ag-annotation-input__meta">
						<span className="ag-meta-selector">
							{ann.selector ? ann.selector.split('>').pop()?.trim() || 'Element' : 'Positional'}
						</span>
						<button
							className="ag-meta-edit-btn"
							onClick={onEnterEdit}
							onKeyDown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault()
									onEnterEdit()
								}
							}}
						>
							{t.clickToEdit}
						</button>
					</div>

					{isEditing ? (
						<textarea
							className="ag-annotation-input__textarea"
							value={editComment}
							onChange={(e) => setEditComment(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Enter' && e.metaKey) onSaveEdit()
							}}
							autoFocus
						/>
					) : (
						<button
							className="ag-annotation-input__text-display"
							onClick={() => {
								onEnterEdit()
								setEditComment(ann.comment)
							}}
							onKeyDown={(e) => {
								if (e.key === 'Enter' || e.key === ' ') {
									e.preventDefault()
									onEnterEdit()
									setEditComment(ann.comment)
								}
							}}
						>
							{ann.comment}
						</button>
					)}

					<div className="ag-annotation-input__actions">
						{ann.status === AnnotationStatus.VERIFY ? (
							<div
								className="ag-verify-actions"
								style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '10px' }}
							>
								<VerifyPanel
									isRejecting={isRejecting}
									rejectReason={rejectReason}
									setRejectReason={setRejectReason}
									setIsRejecting={setIsRejecting}
									onApprove={onApprove}
									onReject={onReject}
									t={t}
								/>
							</div>
						) : isEditing ? (
							<>
								<button className="ag-annotation-input__btn-cancel" onClick={onCancelEdit}>
									{t.cancel}
								</button>
								<button className="ag-annotation-input__btn-save" onClick={onSaveEdit}>
									{t.save}
								</button>
							</>
						) : (
							<>
								<button className="ag-annotation-input__btn-danger" onClick={onRemove}>
									{t.delete}
								</button>
								<button className="ag-annotation-input__btn-save" onClick={onClose}>
									{t.close}
								</button>
							</>
						)}
					</div>
				</div>
			)}
		</div>
	)
}

const NewAnnotationEditor: React.FC<{
	target: Element
	comment: string
	onChange: (val: string) => void
	onSave: () => void
	onCancel: () => void
	t: typeof en.input
}> = ({ target, comment, onChange, onSave, onCancel, t }) => {
	const overlayRef = useRef<HTMLDivElement>(null)
	const inputRef = useRef<HTMLDivElement>(null)

	useLayoutEffect(() => {
		let rafId: number
		const update = () => {
			if (!target) return
			const rect = target.getBoundingClientRect()

			if (overlayRef.current) {
				overlayRef.current.style.left = `${rect.x}px`
				overlayRef.current.style.top = `${rect.y}px`
				overlayRef.current.style.width = `${rect.width}px`
				overlayRef.current.style.height = `${rect.height}px`
			}

			if (inputRef.current) {
				const PANEL_WIDTH = 320
				const PANEL_HEIGHT = 180
				const winW = window.innerWidth
				const winH = window.innerHeight
				const GAP = 12

				const spaceRight = winW - rect.right
				const spaceLeft = rect.left

				let x = rect.right + GAP

				if (spaceRight < PANEL_WIDTH + GAP) {
					if (spaceLeft > spaceRight) {
						x = rect.left - PANEL_WIDTH - GAP
					} else {
						x = rect.right + GAP
					}
				}

				if (x + PANEL_WIDTH > winW - GAP) {
					x = winW - PANEL_WIDTH - GAP
				}

				if (x < GAP) {
					x = GAP
				}

				let y = rect.top

				if (y + PANEL_HEIGHT > winH - GAP) {
					y = winH - PANEL_HEIGHT - GAP
				}

				if (y < GAP) {
					y = GAP
				}

				inputRef.current.style.left = `${x}px`
				inputRef.current.style.top = `${y}px`
			}
			rafId = requestAnimationFrame(update)
		}
		update()
		return () => cancelAnimationFrame(rafId)
	}, [target])

	const handleKeyDown = (e: React.KeyboardEvent) => {
		if (e.key === 'Enter' && e.metaKey) {
			onSave()
		} else if (e.key === 'Escape') {
			onCancel()
		}
	}

	return (
		<>
			<div
				ref={overlayRef}
				className={UI_CLASSES.HIGHLIGHT_OVERLAY}
				style={{
					borderColor: '#ef4444',
					background: 'rgba(239, 68, 68, 0.1)',
					position: 'fixed',
				}}
			/>

			<div
				ref={inputRef}
				className="ag-annotation-input"
				style={{
					position: 'fixed',
					width: '320px',
				}}
			>
				<textarea
					className="ag-annotation-input__textarea"
					value={comment}
					onChange={(e) => onChange(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder={t.placeholder}
					autoFocus
				/>
				<div className="ag-annotation-input__actions">
					<button className="ag-annotation-input__btn-cancel" onClick={onCancel}>
						{t.cancel}
					</button>
					<button className="ag-annotation-input__btn-save" onClick={onSave}>
						{t.saveShortcut}
					</button>
				</div>
			</div>
		</>
	)
}

const AnnotationLayer: React.FC<AnnotationLayerProps> = ({
	annotations,
	selectedElement,
	onAddAnnotation,
	onUpdateAnnotation,
	onRemoveAnnotation,
	onApproveFix,
	onRejectFix,
	expandedId,
	setExpandedId,
	onCancelSelect,
	t,
}) => {
	const [comment, setComment] = useState('')

	const [editingId, setEditingId] = useState<string | null>(null)
	const [editComment, setEditComment] = useState('')

	const handleSave = () => {
		if (comment.trim()) {
			logger.info('User added new annotation manually via layer')
			onAddAnnotation(comment.trim())
			setComment('')
		}
	}

	const handleCancel = () => {
		setComment('')
		onCancelSelect()
	}

	const handleUpdateSave = (id: string) => {
		if (editComment.trim()) {
			onUpdateAnnotation(id, { comment: editComment.trim() })
			setEditingId(null)
			setExpandedId(null)
		}
	}

	const handleExpandClick = (ann: Annotation) => {
		if (expandedId === ann.id) {
			setExpandedId(null)
			setEditingId(null)
		} else {
			setExpandedId(ann.id)
			setEditingId(null)
			setEditComment(ann.comment)
		}
	}

	return (
		<>
			{annotations.map((ann, index) => (
				<AnnotationItem
					key={ann.id}
					ann={ann}
					index={index}
					isExpanded={expandedId === ann.id}
					isEditing={editingId === ann.id}
					editComment={editComment}
					setEditComment={setEditComment}
					onExpand={() => handleExpandClick(ann)}
					onClose={() => setExpandedId(null)}
					onEnterEdit={() => {
						setEditingId(ann.id)
						setEditComment(ann.comment)
					}}
					onCancelEdit={() => setEditingId(null)}
					onSaveEdit={() => handleUpdateSave(ann.id)}
					onRemove={() => {
						logger.info('User removed annotation via bubble:', ann.id)
						onRemoveAnnotation(ann.id)
					}}
					onApprove={() => {
						logger.info('User approved fix via bubble:', ann.id)
						onApproveFix(ann.id)
					}}
					onReject={(reason) => {
						logger.info('User rejected fix via bubble:', ann.id, reason)
						onRejectFix(ann.id, reason)
					}}
					t={t}
				/>
			))}

			{selectedElement && (
				<NewAnnotationEditor
					target={selectedElement}
					comment={comment}
					onChange={setComment}
					onSave={handleSave}
					onCancel={handleCancel}
					t={t}
				/>
			)}
		</>
	)
}

export default AnnotationLayer
