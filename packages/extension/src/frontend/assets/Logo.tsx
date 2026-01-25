import React from 'react'

export const Logo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
	<svg width="128" height="128" viewBox="0 0 128 128" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
		<defs>
			<linearGradient id="grad_dark" x1="20" y1="20" x2="108" y2="108" gradientUnits="userSpaceOnUse">
				<stop offset="0%" stopColor="#00FFFF" />
				<stop offset="100%" stopColor="#7B2CBF" />
			</linearGradient>
			<filter id="glow_dark">
				<feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
				<feMerge>
					<feMergeNode in="coloredBlur" />
					<feMergeNode in="SourceGraphic" />
				</feMerge>
			</filter>
		</defs>

		<circle
			cx="64"
			cy="64"
			r="50"
			stroke="url(#grad_dark)"
			strokeWidth="6"
			fill="none"
			filter="url(#glow_dark)"
			opacity="0.9"
		/>

		<circle cx="64" cy="64" r="38" stroke="#00FFFF" strokeWidth="1" fill="none" opacity="0.5" strokeDasharray="2 4" />

		<circle cx="64" cy="64" r="28" fill="#0F172A" stroke="#7B2CBF" strokeWidth="2" />

		<text
			x="64"
			y="73"
			fontFamily="Arial, sans-serif"
			fontWeight="800"
			fontSize="24"
			fill="#00FFFF"
			textAnchor="middle"
			letterSpacing="2"
		>
			AI
		</text>
	</svg>
)
