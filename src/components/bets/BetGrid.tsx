import type { Bet } from '@/types/bet';
import { SimpleGrid, Stack, Text, Title } from '@mantine/core';
import { BetCard } from './BetCard';

interface BetGridProps {
	bets: Bet[];
}

export function BetGrid({ bets }: BetGridProps) {
	if (bets.length === 0) {
		return (
			<Stack align="center" py="xl" gap="sm">
				<Title order={4} c="var(--pm-text-secondary)">
					No markets found
				</Title>
				<Text size="sm" c="var(--pm-text-muted)">
					Try a different filter or check back later
				</Text>
			</Stack>
		);
	}

	return (
		<SimpleGrid cols={{ base: 1, xs: 2, sm: 2, md: 3, lg: 4 }} spacing="md">
			{bets.map((bet) => (
				<BetCard key={bet.id} bet={bet} />
			))}
		</SimpleGrid>
	);
}
