import type { Metadata } from 'next'
import 'uno.css'
import './globals.css'

export const metadata: Metadata = {
	title: 'AgentLens Example',
	description: 'Demonstration of AgentLens capabilities',
}

export default function RootLayout({ children }: { readonly children: React.ReactNode }) {
	return (
		<html lang="zh">
			<body>{children}</body>
		</html>
	)
}
