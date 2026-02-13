import { Button, Center, Stack, Text, Title } from '@mantine/core';
import Link from 'next/link';

export default function NotFound() {
	return (
		<Center mih="60vh">
			<Stack align="center" gap="md">
				<Title order={1} c="dimmed">
					404
				</Title>
				<Text c="dimmed">Page not found</Text>
				<Button component={Link} href="/" variant="outline">
					Back to Markets
				</Button>
			</Stack>
		</Center>
	);
}
