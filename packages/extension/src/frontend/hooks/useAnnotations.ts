import { useState, useEffect, useCallback } from 'react'
import type { Annotation, StoredData } from '@/frontend/types'
import { StorageKeys } from '@/shared/constants'
import { logger } from '@/frontend/utils/logger'

const STORAGE_KEY = StorageKeys.ANNOTATIONS

export function useAnnotations() {
	const [annotations, setAnnotations] = useState<Annotation[]>([])
	const currentUrl = globalThis.location.href

	useEffect(() => {
		chrome.storage.local.get([STORAGE_KEY], (result) => {
			const data = result[STORAGE_KEY] as StoredData | undefined
			if (data?.[currentUrl]) {
				logger.debug('Loaded annotations from local storage for', currentUrl, data[currentUrl])
				setAnnotations(data[currentUrl])
			}
		})
	}, [currentUrl])

	const saveToStorage = useCallback(
		(newAnnotations: Annotation[]) => {
			chrome.storage.local.get([STORAGE_KEY], (result) => {
				const data = (result[STORAGE_KEY] as StoredData) || {}
				data[currentUrl] = newAnnotations
				chrome.storage.local.set({ [STORAGE_KEY]: data }, () => {
					logger.debug('Annotations persisted to storage:', newAnnotations.length, 'items')
				})
			})
		},
		[currentUrl],
	)

	const addAnnotation = useCallback(
		(annotation: Annotation) => {
			logger.info('Adding new annotation:', annotation.id, annotation.comment)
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
			logger.info('Removing annotation:', id)
			setAnnotations((prev) => {
				const updated = prev.filter((a) => a.id !== id)
				saveToStorage(updated)
				return updated
			})
		},
		[saveToStorage],
	)

	const clearAll = useCallback(() => {
		logger.warn('Clearing all annotations for current page')
		setAnnotations([])
		saveToStorage([])
	}, [saveToStorage])

	const resolveAnnotation = useCallback(
		(id: string) => {
			logger.info('Resolving annotation:', id)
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
			logger.debug('Updating annotation:', id, updates)
			setAnnotations((prev) => {
				const updated = prev.map((a) => (a.id === id ? { ...a, ...updates } : a))
				saveToStorage(updated)
				return updated
			})
		},
		[saveToStorage],
	)

	const setAllAnnotations = useCallback(
		(newAnnotations: Annotation[]) => {
			logger.info('Setting all annotations (sync from server):', newAnnotations.length)
			setAnnotations(newAnnotations)
			saveToStorage(newAnnotations)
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
		setAllAnnotations,
	}
}
