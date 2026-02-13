'use client';

import { Group, Text } from '@mantine/core';

export function CoinDisplay({ amount }: { amount: number }) {
	return (
		<Group
			gap={4}
			style={{
				padding: '4px 10px',
				borderRadius: 6,
				backgroundColor: 'var(--pm-green-bg)',
			}}
		>
			<Text size="xs" fw={600} c="var(--pm-green)">
				{amount.toLocaleString()}
			</Text>
			<Text size="xs" c="var(--pm-green)" style={{ opacity: 0.7 }}>
				coins
			</Text>
		</Group>
	);
}
