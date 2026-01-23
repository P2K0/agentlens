import React, { useState, useRef, useLayoutEffect } from 'react'
import type { Annotation } from '@/frontend/types'

interface AnnotationLayerProps {
  annotations: Annotation[]
  selectedElement: Element | null
  onAddAnnotation: (comment: string) => void
  onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void
  onRemoveAnnotation: (id: string) => void
  onCancelSelect: () => void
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
  onSaveEdit: () => void
  onRemove: () => void
}> = ({
  ann, index, isExpanded, isEditing,
  editComment, setEditComment,
  onExpand, onClose, onEnterEdit, onSaveEdit, onRemove
}) => {
    const bubbleRef = useRef<HTMLDivElement>(null)
    const [panelStyle, setPanelStyle] = useState<React.CSSProperties>({})

    useLayoutEffect(() => {
      let rafId: number
      const updatePosition = () => {
        if (!bubbleRef.current) return

        let found = false
        let currentX = 0
        let currentY = 0

        try {
          const target = ann.selector ? document.querySelector(ann.selector) : null
          if (target) {
            const rect = target.getBoundingClientRect()
            currentX = rect.right
            currentY = rect.top
            bubbleRef.current.style.display = 'block'
            bubbleRef.current.classList.remove('ag-annotation-bubble--ghost')
            bubbleRef.current.classList.add('ag-annotation-bubble--active')
            bubbleRef.current.style.left = `${currentX - 12}px`
            bubbleRef.current.style.top = `${currentY - 12}px`
            found = true
          }
        } catch (e) {
          void e
        }

        if (!found) {
          currentX = ann.rect.x - window.scrollX + ann.rect.width
          currentY = ann.rect.y - window.scrollY
          bubbleRef.current.style.display = 'block'
          bubbleRef.current.style.left = `${currentX - 12}px`
          bubbleRef.current.style.top = `${currentY - 12}px`
          bubbleRef.current.classList.remove('ag-annotation-bubble--active')
          bubbleRef.current.classList.add('ag-annotation-bubble--ghost')
        }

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

        const wouldOverflowRight = currentX + PANEL_WIDTH > winW - 20
        if (wouldOverflowRight) {
          style.right = '0'
          style.left = 'auto'
        } else {
          style.left = '0'
          style.right = 'auto'
        }

        const wouldOverflowBottom = currentY + PANEL_HEIGHT > winH - 20
        if (wouldOverflowBottom) {
          style.bottom = '100%'
          style.top = 'auto'
          style.marginBottom = '8px'
        } else {
          style.top = '100%'
          style.bottom = 'auto'
          style.marginTop = '8px'
        }

        setPanelStyle(prev => {
          if (JSON.stringify(prev) === JSON.stringify(style)) return prev
          return style
        })

        rafId = requestAnimationFrame(updatePosition)
      }

      updatePosition()
      return () => cancelAnimationFrame(rafId)
    }, [ann.selector, ann.rect])

    return (
      <div
        ref={bubbleRef}
        className="ag-annotation-bubble"
        style={{
          position: 'fixed',
          zIndex: 2147483645,
        }}
      >
        <div
          className="ag-annotation-bubble__marker"
          onClick={onExpand}
          title={ann.comment}
        >
          {index + 1}
        </div>

        {isExpanded && (
          <div className="ag-annotation-input" style={panelStyle}>
            <div style={{ marginBottom: 8, fontSize: 12, color: '#6b7280' }}>
              {ann.selector}
              <span style={{ marginLeft: 8, color: '#9ca3af', cursor: 'pointer' }} onClick={onEnterEdit}>
                (点击修改)
              </span>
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
              <div
                style={{ fontSize: 14, color: '#1f2937', minHeight: '60px', cursor: 'text' }}
                onClick={() => {
                  onEnterEdit()
                  setEditComment(ann.comment)
                }}
              >
                {ann.comment}
              </div>
            )}

            <div className="ag-annotation-input__actions">
              <button className="ag-annotation-input__btn-cancel" onClick={onRemove}>
                删除
              </button>
              {isEditing ? (
                <button className="ag-annotation-input__btn-save" onClick={onSaveEdit}>
                  保存
                </button>
              ) : (
                <button className="ag-annotation-input__btn-save" onClick={onClose}>
                  关闭
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    )
  }

const AnnotationLayer: React.FC<AnnotationLayerProps> = ({
  annotations,
  selectedElement,
  onAddAnnotation,
  onUpdateAnnotation,
  onRemoveAnnotation,
  onCancelSelect,
}) => {
  const [comment, setComment] = useState('')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editComment, setEditComment] = useState('')

  const handleSave = () => {
    if (comment.trim()) {
      onAddAnnotation(comment.trim())
      setComment('')
    }
  }

  const handleCancel = () => {
    setComment('')
    onCancelSelect()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && e.metaKey) {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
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

  const getInputPosition = () => {
    if (!selectedElement) return { x: 0, y: 0, alignRight: false, alignBottom: false }
    const rect = selectedElement.getBoundingClientRect()
    const PANEL_WIDTH = 320
    const PANEL_HEIGHT = 180
    const winW = window.innerWidth
    const winH = window.innerHeight

    let x = rect.right + 10
    let y = rect.top
    let alignRight = false
    let alignBottom = false

    if (x + PANEL_WIDTH > winW - 20) {
      x = rect.left - PANEL_WIDTH - 10
      alignRight = true
    }
    if (y + PANEL_HEIGHT > winH - 20) {
      y = winH - PANEL_HEIGHT - 20
      alignBottom = true
    }

    if (x < 10) x = 10
    if (y < 10) y = 10

    return { x, y, alignRight, alignBottom }
  }

  const inputPos = getInputPosition()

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
          onSaveEdit={() => handleUpdateSave(ann.id)}
          onRemove={() => onRemoveAnnotation(ann.id)}
        />
      ))}

      {selectedElement && (
        <>
          <div
            className="ag-highlight-overlay"
            style={{
              left: selectedElement.getBoundingClientRect().x,
              top: selectedElement.getBoundingClientRect().y,
              width: selectedElement.getBoundingClientRect().width,
              height: selectedElement.getBoundingClientRect().height,
              borderColor: '#ef4444',
              background: 'rgba(239, 68, 68, 0.1)',
              position: 'fixed'
            }}
          />

          <div
            className="ag-annotation-input"
            style={{
              left: inputPos.x,
              top: inputPos.y,
              position: 'fixed',
              width: '320px',
            }}
          >
            <textarea
              className="ag-annotation-input__textarea"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="描述这个元素的问题或建议..."
              autoFocus
            />
            <div className="ag-annotation-input__actions">
              <button className="ag-annotation-input__btn-cancel" onClick={handleCancel}>
                取消
              </button>
              <button className="ag-annotation-input__btn-save" onClick={handleSave}>
                保存 (⌘↵)
              </button>
            </div>
          </div>
        </>
      )}
    </>
  )
}

export default AnnotationLayer
