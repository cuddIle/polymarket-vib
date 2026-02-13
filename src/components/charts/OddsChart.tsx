'use client';

import type { ChartDataPoint } from '@/types/bet';
import { Box, Skeleton, Text } from '@mantine/core';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';

const OddsChartInner = dynamic(() => import('./OddsChartInner'), {
	ssr: false,
	loading: () => <Skeleton height={300} radius="md" />,
});

interface OddsChartProps {
	data: ChartDataPoint[];
	optionNames: string[];
}

export function OddsChart({ data, optionNames }: OddsChartProps) {
	const formattedData = useMemo(
		() =>
			data.map((point) => ({
				...point,
				time: new Date(point.timestamp).toLocaleDateString('en-US', {
					month: 'short',
					day: 'numeric',
				}),
			})),
		[data],
	);

	if (data.length === 0) {
		return (
			<Box
				p="xl"
				ta="center"
				style={{
					backgroundColor: 'var(--pm-surface)',
					border: '1px solid var(--pm-border)',
					borderRadius: 12,
				}}
			>
				<Text c="var(--pm-text-secondary)">No trading history yet</Text>
			</Box>
		);
	}

	return (
		<Box
			p="lg"
			style={{
				backgroundColor: 'var(--pm-surface)',
				border: '1px solid var(--pm-border)',
				borderRadius: 12,
			}}
		>
			<Text fw={600} mb="md" c="var(--pm-text)">
				Probability Over Time
			</Text>
			<OddsChartInner data={formattedData} optionNames={optionNames} />
		</Box>
	);
}
