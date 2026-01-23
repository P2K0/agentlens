import React, { useState, useEffect, useCallback, useRef } from 'react'

interface InspectorProps {
  onElementSelect: (element: Element, rect: DOMRect) => void
}

const Inspector: React.FC<InspectorProps> = ({ onElementSelect }) => {
  const [hoveredElement, setHoveredElement] = useState<Element | null>(null)
  const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null)
  const [infoPosition, setInfoPosition] = useState({ x: 0, y: 0 })
  const containerRef = useRef<HTMLDivElement>(null)

  const getShadowHost = useCallback(() => {
    return document.getElementById('agentlens-extension-host')
  }, [])

  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      const target = e.target as Element
      const shadowHost = getShadowHost()

      if (shadowHost?.contains(target) || target === shadowHost) {
        return
      }

      setHoveredElement(target)
      const rect = target.getBoundingClientRect()
      setHighlightRect(rect)

      let x = e.clientX + 15
      let y = e.clientY + 15

      if (x + 250 > window.innerWidth) {
        x = e.clientX - 260
      }
      if (y + 100 > window.innerHeight) {
        y = e.clientY - 110
      }

      setInfoPosition({ x, y })
    },
    [getShadowHost],
  )

  const handleClick = useCallback(
    (e: MouseEvent) => {
      const target = e.target as Element
      const shadowHost = getShadowHost()

      if (shadowHost?.contains(target) || target === shadowHost) {
        return
      }

      e.preventDefault()
      e.stopPropagation()

      if (hoveredElement) {
        const rect = hoveredElement.getBoundingClientRect()
        onElementSelect(hoveredElement, rect)
      }
    },
    [hoveredElement, onElementSelect, getShadowHost],
  )

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      setHoveredElement(null)
      setHighlightRect(null)
    }
  }, [])

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove, true)
    document.addEventListener('click', handleClick, true)
    document.addEventListener('keydown', handleKeyDown, true)

    document.body.style.cursor = 'crosshair'

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true)
      document.removeEventListener('click', handleClick, true)
      document.removeEventListener('keydown', handleKeyDown, true)
      document.body.style.cursor = ''
    }
  }, [handleMouseMove, handleClick, handleKeyDown])

  if (!highlightRect || !hoveredElement) {
    return null
  }

  const tagName = hoveredElement.tagName.toLowerCase()
  const className =
    hoveredElement.className && typeof hoveredElement.className === 'string'
      ? hoveredElement.className.split(' ').slice(0, 2).join('.')
      : ''
  const id = hoveredElement.id ? `#${hoveredElement.id}` : ''

  return (
    <div ref={containerRef}>
      <div
        className="ag-highlight-overlay"
        style={{
          left: highlightRect.x,
          top: highlightRect.y,
          width: highlightRect.width,
          height: highlightRect.height,
        }}
      />

      <div
        className="ag-info-panel"
        style={{
          left: infoPosition.x,
          top: infoPosition.y,
        }}
      >
        <div>
          <span className="ag-info-panel__tag">&lt;{tagName}&gt;</span>
          {id && <span style={{ color: '#22c55e' }}>{id}</span>}
        </div>
        {className && <div className="ag-info-panel__selector">.{className}</div>}
        <div className="ag-info-panel__dimensions">
          {Math.round(highlightRect.width)} × {Math.round(highlightRect.height)}
        </div>
      </div>
    </div>
  )
}

export default Inspector
