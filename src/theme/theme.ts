import { createTheme } from '@mantine/core';

export const theme = createTheme({
	primaryColor: 'polyblue',
	colors: {
		dark: [
			'#e2e8f0',
			'#cbd5e1',
			'#94a3b8',
			'#64748b',
			'#475569',
			'#334155',
			'#1e293b',
			'#131a2a',
			'#0d111c',
			'#070a12',
		],
		polyblue: [
			'#eff6ff',
			'#dbeafe',
			'#bfdbfe',
			'#93c5fd',
			'#60a5fa',
			'#3b82f6',
			'#2563eb',
			'#1d4ed8',
			'#1e40af',
			'#1e3a8a',
		],
	},
	fontFamily:
		'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
	headings: {
		fontFamily:
			'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
	},
	defaultRadius: 'md',
	cursorType: 'pointer',
	components: {
		Card: {
			defaultProps: {
				bg: 'dark.7',
			},
		},
		Button: {
			defaultProps: {
				radius: 'md',
			},
		},
	},
});
