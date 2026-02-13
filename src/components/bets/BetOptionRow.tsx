import { Box, Flex, Text } from '@mantine/core';

const OPTION_COLORS = [
	'var(--pm-green)',
	'var(--pm-red)',
	'var(--pm-blue)',
	'#a78bfa',
	'#fb923c',
	'#22d3ee',
];

interface BetOptionRowProps {
	title: string;
	odds: number;
	index: number;
}

export function BetOptionRow({ title, odds, index }: BetOptionRowProps) {
	const color = OPTION_COLORS[index % OPTION_COLORS.length];

	return (
		<Flex
			align="center"
			gap="sm"
			w="100%"
			py={10}
			px="sm"
			style={{
				borderRadius: 8,
				borderBottom: '1px solid var(--pm-border)',
			}}
		>
			<Box
				style={{
					width: 4,
					height: 20,
					borderRadius: 2,
					backgroundColor: color,
					flexShrink: 0,
				}}
			/>
			<Text size="sm" fw={500} style={{ flex: 1 }} c="var(--pm-text)">
				{title}
			</Text>
			<Text size="md" fw={700} c={color} style={{ fontVariantNumeric: 'tabular-nums' }}>
				{odds.toFixed(0)}%
			</Text>
		</Flex>
	);
}
