import React from 'react'
import { createRoot } from 'react-dom/client'
import Settings from './Settings'
import './settings.css'
import 'virtual:uno.css'

const root = createRoot(document.getElementById('root')!)
root.render(
	<React.StrictMode>
		<Settings />
	</React.StrictMode>,
)
