import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import styles from './styles.css?inline'


function createShadowContainer(): ShadowRoot {

  const host = document.createElement('agentlens-root')
  host.id = 'agentlens-extension-host'


  host.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 0;
    height: 0;
    z-index: 2147483647;
    pointer-events: none;
  `

  document.documentElement.appendChild(host)


  const shadow = host.attachShadow({ mode: 'open' })


  const styleSheet = document.createElement('style')
  styleSheet.textContent = styles
  shadow.appendChild(styleSheet)

  return shadow
}


function init() {

  if (document.getElementById('agentlens-extension-host')) {
    return
  }

  const shadow = createShadowContainer()


  const container = document.createElement('div')
  container.id = 'agentlens-app'
  container.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;
    pointer-events: none;
  `
  shadow.appendChild(container)


  const root = createRoot(container)
  root.render(<App />)

  console.log('[AgentLens] Content script injected with Shadow DOM')
}


if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init)
} else {
  init()
}
