import React, { useState } from 'react'
import type { Annotation } from '@/frontend/types'

interface AnnotationListPanelProps {
    isOpen: boolean
    annotations: Annotation[]
    onClose: () => void
    onUpdate: (id: string, updates: Partial<Annotation>) => void
    onRemove: (id: string) => void
}

const AnnotationListPanel: React.FC<AnnotationListPanelProps> = ({
    isOpen,
    annotations,
    onClose,
    onUpdate,
    onRemove,
}) => {
    const [editingId, setEditingId] = useState<string | null>(null)
    const [editComment, setEditComment] = useState('')

    if (!isOpen) return null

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

    return (
        <div className="ag-annotation-list-panel">
            <div className="ag-list-header">
                <h3 className="ag-list-header__title">标注列表 ({annotations.length})</h3>
                <button className="ag-icon-btn" onClick={onClose}>
                    <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none">
                        <path d="M18 6L6 18M6 6l12 12" />
                    </svg>
                </button>
            </div>

            <div className="ag-list-content">
                {annotations.length === 0 ? (
                    <div className="ag-empty-state">暂无标注</div>
                ) : (
                    annotations.map((ann, index) => (
                        <div key={ann.id} className="ag-list-item">
                            <div className="ag-item-header">
                                <span className="ag-item-index">#{index + 1}</span>
                                <span className="ag-item-selector" title={ann.selector}>{ann.selector}</span>
                                <span className="ag-item-time">{new Date(ann.timestamp).toLocaleTimeString()}</span>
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
                                        <button className="ag-btn-small" onClick={() => setEditingId(null)}>取消</button>
                                        <button className="ag-btn-small ag-btn-small--primary" onClick={() => handleUpdate(ann.id)}>保存</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="ag-item-comment" onClick={() => startEditing(ann)} title="点击修改">
                                    {ann.comment}
                                </div>
                            )}

                            <div className="ag-item-actions">
                                <button className="ag-text-btn ag-text-btn--danger" onClick={() => onRemove(ann.id)}>删除</button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    )
}

export default AnnotationListPanel
