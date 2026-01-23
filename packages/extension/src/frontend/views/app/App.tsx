import React, { useState, useEffect, useCallback } from 'react'
import html2canvas from 'html2canvas'
import FloatingController from '@/frontend/components/FloatingController/FloatingController'
import Inspector from '@/frontend/components/Inspector/Inspector'
import AnnotationLayer from '@/frontend/components/AnnotationLayer/AnnotationLayer'
import { useAnnotations } from '@/frontend/hooks/useAnnotations'
import { syncToServer } from '@/frontend/services/sync'
import { ExtensionEvents } from '@/shared/constants'
import type { Annotation } from '@/frontend/types'

const App: React.FC = () => {
  const [isVisible, setIsVisible] = useState(true)
  const [isInspecting, setIsInspecting] = useState(false)
  const [selectedElement, setSelectedElement] = useState<Element | null>(null)

  const { annotations, addAnnotation, updateAnnotation, removeAnnotation, clearAll } = useAnnotations()

  useEffect(() => {
    const handleMessage = (message: { type: string }) => {
      if (message.type === ExtensionEvents.TOGGLE_TOOLBAR) {
        setIsVisible((prev) => !prev)
      }
    }

    chrome.runtime.onMessage.addListener(handleMessage)
    return () => chrome.runtime.onMessage.removeListener(handleMessage)
  }, [])

  useEffect(() => {
    const url = window.location.href
    syncToServer(url, annotations)
  }, [annotations])

  const handleElementSelect = useCallback((element: Element) => {
    setSelectedElement(element)
    setIsInspecting(false)
  }, [])

  const handleAddAnnotation = useCallback(
    async (comment: string) => {
      if (!selectedElement) return

      const rect = selectedElement.getBoundingClientRect()
      const selector = generateSelector(selectedElement)

      let snapshot = ''
      try {
        const canvas = await html2canvas(selectedElement as HTMLElement, {
          useCORS: true,
          logging: false,
          scale: 1,
          backgroundColor: null,
        })
        snapshot = canvas.toDataURL('image/png')
      } catch (e) {
        console.error('[AgentLens] Snapshot failed:', e)
      }

      const annotation: Annotation = {
        id: `ann_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
        selector,
        comment,
        rect: {
          x: rect.x + window.scrollX,
          y: rect.y + window.scrollY,
          width: rect.width,
          height: rect.height,
        },
        cssProperties: getComputedStyles(selectedElement),
        snapshot,
        timestamp: Date.now(),
        resolved: false,
      }

      addAnnotation(annotation)
      setSelectedElement(null)
    },
    [selectedElement, addAnnotation],
  )

  const handleCancelSelect = useCallback(() => {
    setSelectedElement(null)
  }, [])

  return (
    <>
      <FloatingController
        isVisible={isVisible}
        isInspecting={isInspecting}
        annotationCount={annotations.length}
        annotations={annotations}
        onToggleInspector={() => setIsInspecting((prev) => !prev)}
        onClearAll={clearAll}
        onClose={() => setIsVisible(false)}
        onUpdateAnnotation={updateAnnotation}
        onRemoveAnnotation={removeAnnotation}
      />

      {isInspecting && <Inspector onElementSelect={handleElementSelect} />}

      <AnnotationLayer
        annotations={annotations}
        selectedElement={selectedElement}
        onAddAnnotation={handleAddAnnotation}
        onUpdateAnnotation={updateAnnotation}
        onRemoveAnnotation={removeAnnotation}
        onCancelSelect={handleCancelSelect}
      />
    </>
  )
}

function generateSelector(element: Element): string {
  if (element.id && !element.id.includes(':') && !/\d{4,}/.test(element.id)) {
    return `#${CSS.escape(element.id)}`
  }

  const path: string[] = []
  let current: Element | null = element

  while (current && current !== document.documentElement) {
    let selector = current.tagName.toLowerCase()

    if (current.className && typeof current.className === 'string') {
      const classes = current.className.trim().split(/\s+/)
        .filter(c => c && !c.includes(':') && !c.includes('[') && !c.includes('.'))
        .slice(0, 1)

      if (classes.length > 0) {
        selector += '.' + CSS.escape(classes[0])
      }
    }

    try {
      const parent = current.parentElement
      if (parent) {
        const siblings = Array.from(parent.children).filter(child => child.tagName === (current as Element).tagName)
        const index = siblings.indexOf(current) + 1
        selector += `:nth-of-type(${index})`
      }
    } catch (e) {
      void e
    }

    path.unshift(selector)
    current = current.parentElement

    if (path.length >= 5) break
  }

  return path.join(' > ')
}

function getComputedStyles(element: Element): Record<string, string> {
  const computed = window.getComputedStyle(element)
  return {
    width: computed.width,
    height: computed.height,
    padding: computed.padding,
    margin: computed.margin,
    fontSize: computed.fontSize,
    color: computed.color,
    backgroundColor: computed.backgroundColor,
  }
}

export default App
