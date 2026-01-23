import { useRef, useLayoutEffect, useState } from 'react'
import { useLocalStorageState } from 'ahooks'

interface Position {
    x: number
    y: number
}

interface UseDraggableOptions {
    buttonSize: number
    padding: number
    storageKey?: string
}

export const useDraggable = ({ buttonSize, padding, storageKey = 'agentlens-float-pos' }: UseDraggableOptions) => {
    const [winSize, setWinSize] = useState({
        width: window.innerWidth,
        height: window.innerHeight,
    })

    const [position, setPosition] = useLocalStorageState<Position>(storageKey, {
        defaultValue: {
            x: window.innerWidth - buttonSize - padding,
            y: window.innerHeight - buttonSize - padding,
        },
    })

    const isDragging = useRef(false)
    const dragStartPos = useRef({ x: 0, y: 0 })
    const initialBtnPos = useRef({ x: 0, y: 0 })

    useLayoutEffect(() => {
        const handleResize = () => {
            setWinSize({
                width: window.innerWidth,
                height: window.innerHeight,
            })
        }
        window.addEventListener('resize', handleResize)
        return () => window.removeEventListener('resize', handleResize)
    }, [])

    const winWidth = winSize.width
    const winHeight = winSize.height

    useLayoutEffect(() => {
        if (!position) return

        let newX = position.x
        let newY = position.y
        let changed = false

        if (newX > winWidth - buttonSize) {
            newX = winWidth - buttonSize - padding
            changed = true
        }
        if (newY > winHeight - buttonSize) {
            newY = winHeight - buttonSize - padding
            changed = true
        }
        if (newX < 0) {
            newX = padding
            changed = true
        }
        if (newY < 0) {
            newY = padding
            changed = true
        }

        if (changed) {
            setPosition({ x: newX, y: newY })
        }
    }, [winWidth, winHeight, buttonSize, padding, position, setPosition])

    const calculateFinalPosition = (dx: number, dy: number) => {
        let finalX = initialBtnPos.current.x + dx
        let finalY = initialBtnPos.current.y + dy
        finalX = Math.max(0, Math.min(finalX, winWidth - buttonSize))
        finalY = Math.max(0, Math.min(finalY, winHeight - buttonSize))
        return { x: finalX, y: finalY }
    }

    return {
        position: position || { x: winWidth - buttonSize - padding, y: winHeight - buttonSize - padding },
        setPosition,
        isDragging,
        dragStartPos,
        initialBtnPos,
        winWidth,
        winHeight,
        calculateFinalPosition
    }
}
