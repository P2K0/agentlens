import React from 'react'

export type IconType = 'list' | 'inspect' | 'export' | 'clear' | 'close' | 'chevron-down' | 'scan' | 'wand' | 'logo'

interface IconProps {
    name: IconType
    className?: string
}

const Icon: React.FC<IconProps> = ({ name, className }) => {
    switch (name) {
        case 'list':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
            )
        case 'inspect':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51L3 3z" />
                    <path d="M13 13l6 6" />
                </svg>
            )
        case 'export':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <path d="M14 2v6h6M12 18v-6M9 15l3 3 3-3" />
                </svg>
            )
        case 'clear':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
            )
        case 'close':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M18 6L6 18M6 6l12 12" />
                </svg>
            )
        case 'chevron-down':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <path d="M6 9l6 6 6-6" />
                </svg>
            )
        case 'scan':
            return (
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 6v12M6 12h12" />
                </svg>
            )
        case 'logo':
            return (
                <img
                    src={chrome.runtime.getURL('logo.svg')}
                    className={className}
                    alt="AgentLens"
                />
            )
        default:
            return null
    }
}

export default Icon
