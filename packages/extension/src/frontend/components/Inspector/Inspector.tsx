import React, { useState, useEffect, useCallback, useRef } from 'react'
import { logger } from '@/frontend/utils/logger'
import { DOM_ELEMENT_IDS, UI_CLASSES } from '@/shared/constants'
import { useEventListener, useKeyPress } from 'ahooks'

interface InspectorProps {
	onElementSelect: (element: Element, rect: DOMRect) => void
}

const Inspector: React.FC<InspectorProps> = ({ onElementSelect }) => {
	const [hoveredElement, setHoveredElement] = useState<Element | null>(null)
	const [highlightRect, setHighlightRect] = useState<DOMRect | null>(null)
	const containerRef = useRef<HTMLDivElement>(null)

	const getShadowHost = useCallback(() => {
		return document.getElementById(DOM_ELEMENT_IDS.EXTENSION_HOST)
	}, [])

	useEventListener(
		'mousemove',
		(e: MouseEvent) => {
			const target = e.target as Element
			const shadowHost = getShadowHost()

			if (shadowHost?.contains(target) || target === shadowHost) {
				return
			}

			setHoveredElement(target)
			const rect = target.getBoundingClientRect()
			setHighlightRect(rect)
		},
		{ capture: true },
	)

	useEventListener(
		'click',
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
				logger.info('Inspector element selected:', hoveredElement.tagName.toLowerCase(), {
					id: hoveredElement.id,
					classes: hoveredElement.className,
				})
				onElementSelect(hoveredElement, rect)
			}
		},
		{ capture: true },
	)

	useKeyPress('esc', () => {
		setHoveredElement(null)
		setHighlightRect(null)
	})

	useEffect(() => {
		document.body.style.cursor = 'crosshair'
		return () => {
			document.body.style.cursor = ''
		}
	}, [])

	if (!highlightRect || !hoveredElement) {
		return null
	}

	const tagName = hoveredElement.tagName.toLowerCase()
	const className =
		hoveredElement.className && typeof hoveredElement.className === 'string'
			? hoveredElement.className.split(' ').slice(0, 2).join('.')
			: ''
	const id = hoveredElement.id ? `#${hoveredElement.id}` : ''

	const isAtTop = highlightRect.y < 30
	const panelStyle: React.CSSProperties = {
		left: highlightRect.x,
		top: highlightRect.y,
		transform: isAtTop ? 'translateY(0)' : 'translateY(-100%)',
		borderTopLeftRadius: isAtTop ? 0 : 4,
		borderBottomLeftRadius: isAtTop ? 4 : 0,
	}

	return (
		<div ref={containerRef}>
			<div
				className={UI_CLASSES.HIGHLIGHT_OVERLAY}
				style={{
					left: highlightRect.x,
					top: highlightRect.y,
					width: highlightRect.width,
					height: highlightRect.height,
				}}
			/>

			<div className={UI_CLASSES.INFO_PANEL} style={panelStyle}>
				<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
					<span className={`${UI_CLASSES.INFO_PANEL}__tag`}>{tagName}</span>
					{id && <span style={{ color: '#fbbf24' }}>{id}</span>}
					{className && <span className={`${UI_CLASSES.INFO_PANEL}__selector`}>.{className}</span>}
				</div>
				<div className={`${UI_CLASSES.INFO_PANEL}__dimensions`}>
					{Math.round(highlightRect.width)} × {Math.round(highlightRect.height)}
				</div>
			</div>
		</div>
	)
}

export default Inspector
