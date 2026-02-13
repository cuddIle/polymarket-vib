import '@mantine/core/styles.css';
import '@mantine/notifications/styles.css';
import './globals.css';

import { Navbar } from '@/components/layout/Navbar';
import { theme } from '@/theme/theme';
import { ColorSchemeScript, MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import type { Metadata } from 'next';

export const metadata: Metadata = {
	title: 'Polymarket',
	description: 'Prediction market platform',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
	return (
		<html lang="en" data-mantine-color-scheme="dark">
			<head>
				<ColorSchemeScript forceColorScheme="dark" />
			</head>
			<body>
				<MantineProvider theme={theme} forceColorScheme="dark">
					<Notifications position="top-right" />
					<Navbar />
					{children}
				</MantineProvider>
			</body>
		</html>
	);
}
