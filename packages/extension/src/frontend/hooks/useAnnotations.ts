import { useState, useEffect, useCallback } from 'react'
import type { Annotation, StoredData } from '@/frontend/types'

const STORAGE_KEY = 'agentlens_annotations'

export function useAnnotations() {
  const [annotations, setAnnotations] = useState<Annotation[]>([])
  const currentUrl = window.location.href


  useEffect(() => {
    chrome.storage.local.get([STORAGE_KEY], (result) => {
      const data = result[STORAGE_KEY] as StoredData | undefined
      if (data && data[currentUrl]) {
        setAnnotations(data[currentUrl])
      }
    })
  }, [currentUrl])


  const saveToStorage = useCallback(
    (newAnnotations: Annotation[]) => {
      chrome.storage.local.get([STORAGE_KEY], (result) => {
        const data = (result[STORAGE_KEY] as StoredData) || {}
        data[currentUrl] = newAnnotations
        chrome.storage.local.set({ [STORAGE_KEY]: data })
      })
    },
    [currentUrl],
  )


  const addAnnotation = useCallback(
    (annotation: Annotation) => {
      setAnnotations((prev) => {
        const updated = [...prev, annotation]
        saveToStorage(updated)
        return updated
      })
    },
    [saveToStorage],
  )


  const removeAnnotation = useCallback(
    (id: string) => {
      setAnnotations((prev) => {
        const updated = prev.filter((a) => a.id !== id)
        saveToStorage(updated)
        return updated
      })
    },
    [saveToStorage],
  )


  const clearAll = useCallback(() => {
    setAnnotations([])
    saveToStorage([])
  }, [saveToStorage])


  const resolveAnnotation = useCallback(
    (id: string) => {
      setAnnotations((prev) => {
        const updated = prev.map((a) => (a.id === id ? { ...a, resolved: true } : a))
        saveToStorage(updated)
        return updated
      })
    },
    [saveToStorage],
  )

  const updateAnnotation = useCallback(
    (id: string, updates: Partial<Annotation>) => {
      setAnnotations((prev) => {
        const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
        saveToStorage(updated)
        return updated
      })
    },
    [saveToStorage],
  )



  return {
    annotations,
    addAnnotation,
    removeAnnotation,
    clearAll,
    resolveAnnotation,
    updateAnnotation,
  }
}
