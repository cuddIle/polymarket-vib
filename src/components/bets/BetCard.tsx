'use client';

import type { Bet } from '@/types/bet';
import { Box, Flex, Text } from '@mantine/core';
import Link from 'next/link';

interface BetCardProps {
	bet: Bet;
}

export function BetCard({ bet }: BetCardProps) {
	const isBinary = bet.options.length === 2;
	const topOptions = bet.options.slice(0, 4);

	return (
		<Box
			component={Link}
			href={`/bet/${bet.id}`}
			style={{
				border: '1px solid var(--pm-border)',
				borderRadius: 8,
				backgroundColor: 'var(--pm-surface)',
				cursor: 'pointer',
				display: 'flex',
				flexDirection: 'column',
				height: '100%',
				textDecoration: 'none',
				overflow: 'hidden',
				transition: 'border-color 150ms ease, background-color 150ms ease',
			}}
			className="bet-card"
			onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
				e.currentTarget.style.borderColor = 'var(--pm-border-hover)';
				e.currentTarget.style.backgroundColor = 'var(--pm-surface-hover)';
			}}
			onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
				e.currentTarget.style.borderColor = 'var(--pm-border)';
				e.currentTarget.style.backgroundColor = 'var(--pm-surface)';
			}}
		>
			<Box p="sm" style={{ flex: 1 }}>
				<Text fw={500} size="sm" lineClamp={2} c="var(--pm-text)" mb="sm" lh={1.45}>
					{bet.title}
				</Text>

				{isBinary ? (
					<BinaryOptions options={bet.options} />
				) : (
					<MultiOptions options={topOptions} total={bet.options.length} />
				)}
			</Box>

			<Flex
				justify="space-between"
				align="center"
				px="sm"
				py={8}
				style={{ borderTop: '1px solid var(--pm-border)' }}
			>
				<Flex gap={8}>
					{bet.labels.slice(0, 2).map((label) => (
						<Text key={label} size="xs" c="var(--pm-text-muted)" tt="capitalize">
							{label}
						</Text>
					))}
				</Flex>
				<Text size="xs" c="var(--pm-text-muted)">
					${formatVolume(bet.totalVolume)} Vol.
				</Text>
			</Flex>
		</Box>
	);
}

function BinaryOptions({
	options,
}: { options: Array<{ id: number; title: string; currentOdds: number | string }> }) {
	const yesOption = options.find((o) => o.title.toLowerCase() === 'yes') || options[0];
	const noOption = options.find((o) => o.title.toLowerCase() === 'no') || options[1];
	const yesOdds = Number.parseFloat(String(yesOption.currentOdds));
	const noOdds = Number.parseFloat(String(noOption.currentOdds));

	return (
		<Flex gap={8}>
			<Box
				style={{
					flex: 1,
					padding: '8px',
					borderRadius: 6,
					backgroundColor: 'var(--pm-green-bg)',
					textAlign: 'center',
				}}
			>
				<Text size="lg" fw={700} c="var(--pm-green)" lh={1}>
					{yesOdds.toFixed(0)}%
				</Text>
				<Text size="xs" c="var(--pm-green)" mt={2} style={{ opacity: 0.8 }}>
					{yesOption.title}
				</Text>
			</Box>
			<Box
				style={{
					flex: 1,
					padding: '8px',
					borderRadius: 6,
					backgroundColor: 'var(--pm-red-bg)',
					textAlign: 'center',
				}}
			>
				<Text size="lg" fw={700} c="var(--pm-red)" lh={1}>
					{noOdds.toFixed(0)}%
				</Text>
				<Text size="xs" c="var(--pm-red)" mt={2} style={{ opacity: 0.8 }}>
					{noOption.title}
				</Text>
			</Box>
		</Flex>
	);
}

function MultiOptions({
	options,
	total,
}: {
	options: Array<{ id: number; title: string; currentOdds: number | string }>;
	total: number;
}) {
	return (
		<Flex direction="column" gap={4}>
			{options.map((option) => {
				const odds = Number.parseFloat(String(option.currentOdds));
				return (
					<Flex key={option.id} align="center" justify="space-between" py={2}>
						<Text size="xs" c="var(--pm-text-secondary)" truncate style={{ flex: 1 }}>
							{option.title}
						</Text>
						<Text size="sm" fw={600} c="var(--pm-text)" ml="sm">
							{odds.toFixed(0)}%
						</Text>
					</Flex>
				);
			})}
			{total > 4 && (
				<Text size="xs" c="var(--pm-text-muted)">
					+{total - 4} more
				</Text>
			)}
		</Flex>
	);
}

function formatVolume(vol: number): string {
	if (vol >= 1000000) return `${(vol / 1000000).toFixed(1)}m`;
	if (vol >= 1000) return `${(vol / 1000).toFixed(1)}k`;
	return vol.toFixed(0);
}
