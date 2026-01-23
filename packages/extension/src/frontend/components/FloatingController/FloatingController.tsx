import React, { useRef, useState } from 'react'
import TriggerButton from './TriggerButton'
import ControlPanel from './ControlPanel'
import AnnotationListPanel from './AnnotationListPanel'
import type { Annotation } from '@/frontend/types'
import { useDraggable } from '@/frontend/hooks/useDraggable'
import { useExport } from '@/frontend/hooks/useExport'

interface FloatingControllerProps {
    isVisible: boolean
    isInspecting: boolean
    annotationCount: number
    annotations: Annotation[]
    onToggleInspector: () => void
    onClearAll: () => void
    onClose: () => void
    onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void
    onRemoveAnnotation: (id: string) => void
}

const BUTTON_SIZE = 48
const GAP = 8
const PADDING = 20

const FloatingController: React.FC<FloatingControllerProps> = ({
    isVisible,
    isInspecting,
    annotationCount,
    annotations,
    onToggleInspector,
    onClearAll,
    onUpdateAnnotation,
    onRemoveAnnotation,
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
        calculateFinalPosition
    } = useDraggable({ buttonSize: BUTTON_SIZE, padding: PADDING })

    const { exportMarkdown } = useExport()

    const buttonRef = useRef<HTMLDivElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)

    const handlePointerDown = (e: React.PointerEvent) => {
        e.stopPropagation()
        e.preventDefault()

        const target = e.currentTarget as HTMLElement
        target.setPointerCapture(e.pointerId)

        isDragging.current = false
        dragStartPos.current = { x: e.clientX, y: e.clientY }
        initialBtnPos.current = { ...position }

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
            target.releasePointerCapture(ev.pointerId)
            target.removeEventListener('pointermove', handlePointerMove)
            target.removeEventListener('pointerup', handlePointerUp)

            if (buttonRef.current) buttonRef.current.style.transform = ''
            if (panelRef.current) panelRef.current.style.transform = ''

            if (isDragging.current) {
                const dx = ev.clientX - dragStartPos.current.x
                const dy = ev.clientY - dragStartPos.current.y
                setPosition(calculateFinalPosition(dx, dy))
            } else {
                if (isListOpen) {
                    setIsListOpen(false)
                } else {
                    setIsOpen((prev) => !prev)
                }
            }
            isDragging.current = false
        }

        target.addEventListener('pointermove', handlePointerMove)
        target.addEventListener('pointerup', handlePointerUp)
    }

    const handleExportMarkdown = async () => {
        await exportMarkdown(annotations)
        setIsOpen(false)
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
        setIsOpen(false)
        setIsListOpen(true)
    }

    const handleClosePanel = () => {
        setIsOpen(false)
    }

    React.useEffect(() => {
        const handleClickOutside = (e: Event) => {
            if (isDragging.current) return
            const path = e.composedPath()
            const isClickInside = path.some((node) => {
                return (
                    (panelRef.current && node === panelRef.current) ||
                    (buttonRef.current && node === buttonRef.current) ||
                    (node instanceof HTMLElement && node.classList.contains('ag-annotation-list-panel'))
                )
            })
            if (!isClickInside) {
                if (isOpen) setIsOpen(false)
            }
        }

        if (isOpen || isListOpen) {
            document.addEventListener('mousedown', handleClickOutside)
            const shadowRoot = buttonRef.current?.getRootNode() as ShadowRoot
            if (shadowRoot instanceof ShadowRoot) {
                shadowRoot.addEventListener('mousedown', handleClickOutside)
            }
            return () => {
                document.removeEventListener('mousedown', handleClickOutside)
                if (shadowRoot instanceof ShadowRoot) {
                    shadowRoot.removeEventListener('mousedown', handleClickOutside)
                }
            }
        }
    }, [isOpen, isListOpen, isDragging])

    if (!isVisible) return null

    const { x, y } = position
    const showAbove = y > Math.min(250, winHeight / 2)
    const isRightSide = x > winWidth / 2
    const transformStart = showAbove ? 'translateY(10px)' : 'translateY(-10px)'

    const panelStyle: React.CSSProperties = {
        position: 'fixed',
        zIndex: 2147483647,
        left: isRightSide ? 'auto' : `${x}px`,
        right: isRightSide ? `${winWidth - x - BUTTON_SIZE}px` : 'auto',
        top: showAbove ? 'auto' : `${y + BUTTON_SIZE + GAP}px`,
        bottom: showAbove ? `${winHeight - y + GAP}px` : 'auto',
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
                    zIndex: 2147483647,
                    pointerEvents: 'auto'
                }}
                onPointerDown={handlePointerDown}
            >
                <TriggerButton
                    isOpen={isOpen || isListOpen}
                    annotationCount={annotationCount}
                    onClick={() => { }}
                />
            </div>

            <div ref={panelRef} style={panelStyle} className={`ag-control-panel ${isOpen ? 'ag-control-panel--open' : ''}`}>
                <ControlPanel
                    isOpen={isOpen}
                    isInspecting={isInspecting}
                    annotationCount={annotationCount}
                    onToggleInspector={handleToggleInspector}
                    onExportMarkdown={handleExportMarkdown}
                    onClearAll={handleClearAll}
                    onOpenList={handleOpenList}
                    onClose={handleClosePanel}
                />
            </div>

            <AnnotationListPanel
                isOpen={isListOpen}
                annotations={annotations}
                onClose={() => setIsListOpen(false)}
                onUpdate={onUpdateAnnotation}
                onRemove={onRemoveAnnotation}
            />
        </>
    )
}

export default FloatingController
