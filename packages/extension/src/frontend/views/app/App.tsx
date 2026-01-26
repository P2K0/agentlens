import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useInterval, useMount } from 'ahooks'
import { Toast } from '@/frontend/components/Toast'
import html2canvas from 'html2canvas'
import FloatingController from '@/frontend/components/FloatingController/FloatingController'
import Inspector from '@/frontend/components/Inspector/Inspector'
import AnnotationLayer from '@/frontend/components/AnnotationLayer/AnnotationLayer'
import { useAnnotations } from '@/frontend/hooks/useAnnotations'
import {
	syncToServer,
	getSidecarStatus,
	subscribeToUpdates,
	sendVerifyResult,
	fetchFromServer,
} from '@/frontend/services/sync'
import {
	ExtensionEvents,
	AnnotationStatus,
	VerificationResult,
	DEFAULT_SETTINGS,
	STORAGE_KEY_SETTINGS,
	ContentType,
} from '@/shared/constants'
import type { Annotation, ServerStatus, SettingsConfig, SnapshotRequest, VerifyFixRequest } from '@/frontend/types'
import { logger } from '@/frontend/utils/logger'
import { useI18n } from '@/frontend/hooks/useI18n'

const App: React.FC = () => {
	const [isVisible, setIsVisible] = useState(true)
	const [isInspecting, setIsInspecting] = useState(false)
	const [selectedElement, setSelectedElement] = useState<Element | null>(null)
	const [expandedId, setExpandedId] = useState<string | null>(null)
	const [serverStatus, setServerStatus] = useState<ServerStatus>({ online: false, port: 0 })
	const [settings, setSettings] = useState<SettingsConfig>(DEFAULT_SETTINGS)
	const [toastMessage, setToastMessage] = useState<string | null>(null)

	const { annotations, addAnnotation, updateAnnotation, removeAnnotation, clearAll, setAllAnnotations } =
		useAnnotations()

	const t = useI18n(settings.language)

	useEffect(() => {
		chrome.storage.sync.get([STORAGE_KEY_SETTINGS], (result) => {
			if (result[STORAGE_KEY_SETTINGS]) {
				setSettings({ ...DEFAULT_SETTINGS, ...result[STORAGE_KEY_SETTINGS] })
			}
		})

		const handleStorageChange = (changes: { [key: string]: chrome.storage.StorageChange }) => {
			if (changes[STORAGE_KEY_SETTINGS]) {
				setSettings({ ...DEFAULT_SETTINGS, ...changes[STORAGE_KEY_SETTINGS].newValue })
			}
		}
		chrome.storage.onChanged.addListener(handleStorageChange)
		return () => chrome.storage.onChanged.removeListener(handleStorageChange)
	}, [])

	useEffect(() => {
		const handleMessage = (message: { type: string }) => {
			if (message.type === ExtensionEvents.TOGGLE_TOOLBAR) {
				logger.info('Toggling toolbar visibility')
				setIsVisible((prev) => !prev)
			}
		}

		chrome.runtime.onMessage.addListener(handleMessage)
		return () => chrome.runtime.onMessage.removeListener(handleMessage)
	}, [])

	useEffect(() => {
		const url = globalThis.location.href

		syncToServer(url, annotations)
	}, [annotations, updateAnnotation])

	const checkStatus = async () => {
		const status = await getSidecarStatus()
		if (status.online !== serverStatus.online) {
			logger.info(`Server status changed: ${status.online ? 'Online' : 'Offline'} on port ${status.port}`)
		}
		setServerStatus(status)
	}

	useInterval(checkStatus, 5000)

	useMount(() => {
		checkStatus()
	})

	const annotationsRef = useRef(annotations)
	useEffect(() => {
		annotationsRef.current = annotations
	}, [annotations])

	useEffect(() => {
		const unsubscribe = subscribeToUpdates(
			async () => {
				const latest = await fetchFromServer(globalThis.location.href)
				if (latest) {
					setAllAnnotations(latest)
				}
			},
			async (req: SnapshotRequest) => {
				if (req.url && globalThis.location.href !== req.url) return

				const element = document.querySelector(req.selector)

				if (element) {
					try {
						const canvas = await html2canvas(element as HTMLElement, {
							useCORS: true,
							logging: false,
							scale: 1,
							backgroundColor: null,
						})
						const snapshot = canvas.toDataURL(ContentType.PNG)

						updateAnnotation(req.annotationId, { snapshot })
					} catch (e) {
						logger.error('Failed to generate snapshot for remote request:', e)
					}
				} else {
					logger.warn('Snapshot element not found in current DOM:', req.selector)
				}
			},
			async (req: VerifyFixRequest) => {
				// Relaxed URL check: Log warning but don't block if IDs match
				const currentUrl = globalThis.location.href
				if (req.url && !currentUrl.includes(req.url.replace(/\/$/, ''))) {
					logger.warn('Verify request URL mismatch, but proceeding if ID matches:', {
						current: currentUrl,
						req: req.url,
					})
				}

				const targetAnn = annotationsRef.current.find((a) => a.id === req.annotationId)

				if (!targetAnn) {
					logger.warn('Received verify verify request for unknown annotation ID (forcing re-fetch):', req.annotationId)
					// Try to fetch latest from server just in case
					const latest = await fetchFromServer(globalThis.location.href)
					if (latest) {
						setAllAnnotations(latest)
						const found = latest.find((a) => a.id === req.annotationId)
						if (found) {
							updateAnnotation(req.annotationId, { status: AnnotationStatus.VERIFY })
							setExpandedId(req.annotationId)
						}
					}
					return
				}

				const updates: Partial<Annotation> = { status: AnnotationStatus.VERIFY }
				if (targetAnn?.originalComment) {
					updates.comment = targetAnn.originalComment
				}

				updateAnnotation(req.annotationId, updates)
				setExpandedId(req.annotationId)
			},
			(message: string) => {
				setToastMessage(message)
			},
		)

		return () => unsubscribe()
	}, [updateAnnotation, setAllAnnotations, settings.serverPort])

	const handleElementSelect = useCallback((element: Element) => {
		logger.info('Element selected by inspector:', element.tagName)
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
				snapshot = canvas.toDataURL(ContentType.PNG)
			} catch (e) {
				logger.error('Internal snapshot capture failed during manual add:', e)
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
				status: AnnotationStatus.OPEN,
			}

			addAnnotation(annotation)
			setSelectedElement(null)
		},
		[selectedElement, addAnnotation],
	)

	const handleCancelSelect = useCallback(() => {
		setSelectedElement(null)
	}, [])

	const handleApproveFix = useCallback(
		(id: string) => {
			logger.info('User approved fix locally:', id)
			sendVerifyResult(id, VerificationResult.SUCCESS, { message: 'User manually verified and approved fix' })
			removeAnnotation(id)
			setExpandedId(null)
		},
		[removeAnnotation],
	)

	const handleRejectFix = useCallback(
		(id: string, feedback?: string) => {
			logger.info('User rejected fix locally:', id, feedback)
			const message = feedback ? `User rejected fix, feedback: ${feedback}` : 'User rejected fix (not as expected)'
			sendVerifyResult(id, VerificationResult.FAILED, { message })
			const targetAnn = annotations.find((a) => a.id === id)
			const currentTags = targetAnn?.tags || []
			const newTags = currentTags.filter((t) => t !== 'fixed')
			if (!newTags.includes('verification-failed')) newTags.push('verification-failed')

			updateAnnotation(id, {
				status: AnnotationStatus.OPEN,
				comment: feedback ? `[Feedback] ${feedback}` : undefined,
				originalComment: targetAnn?.originalComment || targetAnn?.comment,
				tags: newTags,
			})
			if (feedback) setToastMessage('Feedback submitted, AI will adjust...')
		},
		[annotations, updateAnnotation],
	)

	return (
		<>
			<FloatingController
				isVisible={isVisible}
				isInspecting={isInspecting}
				annotationCount={annotations.length}
				annotations={annotations}
				onToggleInspector={() => setIsInspecting((prev) => !prev)}
				onClearAll={clearAll}
				onUpdateAnnotation={updateAnnotation}
				onRemoveAnnotation={removeAnnotation}
				serverStatus={serverStatus}
				t={t}
			/>

			{isInspecting && <Inspector onElementSelect={handleElementSelect} />}

			<AnnotationLayer
				annotations={annotations}
				selectedElement={selectedElement}
				expandedId={expandedId}
				setExpandedId={setExpandedId}
				onAddAnnotation={handleAddAnnotation}
				onUpdateAnnotation={updateAnnotation}
				onRemoveAnnotation={removeAnnotation}
				onApproveFix={handleApproveFix}
				onRejectFix={handleRejectFix}
				onCancelSelect={handleCancelSelect}
				t={t.input}
			/>
			{toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}
		</>
	)
}

function generateSelector(element: Element): string {
	const idSelector = getIdSelector(element)
	if (idSelector) {
		return idSelector
	}

	const path: string[] = []
	let current: Element | null = element

	while (current && current !== document.documentElement) {
		let selector = current.tagName.toLowerCase()
		selector += getClassSelector(current)
		selector += getNthChildSelector(current)

		path.unshift(selector)
		current = current.parentElement

		if (path.length >= 5) break
	}

	return path.join(' > ')
}

function getIdSelector(element: Element): string | null {
	if (element.id && !element.id.includes(':') && !/\d{4,}/.test(element.id)) {
		return `#${CSS.escape(element.id)}`
	}
	return null
}

function getClassSelector(element: Element): string {
	if (element.className && typeof element.className === 'string') {
		const classes = element.className
			.trim()
			.split(/\s+/)
			.filter((c) => c && !c.includes(':') && !c.includes('[') && !c.includes('.'))
			.slice(0, 1)

		if (classes.length > 0) {
			return '.' + CSS.escape(classes[0])
		}
	}
	return ''
}

function getNthChildSelector(element: Element): string {
	try {
		const parent = element.parentElement
		if (parent) {
			const siblings = Array.from(parent.children).filter((child) => child.tagName === element.tagName)
			const index = siblings.indexOf(element) + 1
			return `:nth-of-type(${index})`
		}
	} catch (e) {
		logger.warn('Error accessing parent element during selector generation:', e)
	}
	return ''
}

function getComputedStyles(element: Element): Record<string, string> {
	const computed = globalThis.getComputedStyle(element)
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
