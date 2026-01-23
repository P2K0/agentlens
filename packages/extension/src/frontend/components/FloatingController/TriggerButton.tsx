import React from 'react'

interface TriggerButtonProps {
    isOpen: boolean
    annotationCount: number
    onClick: () => void
}

const TriggerButton: React.FC<TriggerButtonProps> = ({ isOpen, annotationCount, onClick }) => {
    return (
        <button className={`ag-trigger-button ${isOpen ? 'ag-trigger-button--active' : ''}`} onClick={onClick} title="AgentLens">

            <img src={chrome.runtime.getURL('logo.svg')} className="ag-trigger-icon" alt="AgentLens" />


            {annotationCount > 0 && (
                <span className="ag-notification-badge">{annotationCount > 9 ? '9+' : annotationCount}</span>
            )}
        </button>
    )
}

export default TriggerButton
