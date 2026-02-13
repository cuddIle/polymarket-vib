'use client';

import { Alert, Button, Center, Stack } from '@mantine/core';

// biome-ignore lint/suspicious/noShadowRestrictedNames: Next.js requires this exact export name
export default function Error({
	error,
	reset,
}: {
	error: globalThis.Error & { digest?: string };
	reset: () => void;
}) {
	return (
		<Center mih="60vh">
			<Stack align="center" gap="md" maw={400}>
				<Alert color="red" title="Something went wrong" w="100%">
					{error.message || 'An unexpected error occurred'}
				</Alert>
				<Button onClick={reset} variant="outline">
					Try Again
				</Button>
			</Stack>
		</Center>
	);
}
