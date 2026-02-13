import { BetOptionRow } from '@/components/bets/BetOptionRow';
import { PlaceBetForm } from '@/components/bets/PlaceBetForm';
import { OddsChart } from '@/components/charts/OddsChart';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import type { BetOption, ChartDataPoint } from '@/types/bet';
import { Badge, Box, Container, Flex, Group, Stack, Text, Title } from '@mantine/core';
import { notFound } from 'next/navigation';

interface BetPageProps {
	params: Promise<{ id: string }>;
}

export default async function BetPage({ params }: BetPageProps) {
	const { id } = await params;
	const betId = Number.parseInt(id);
	if (Number.isNaN(betId)) notFound();

	const betResult = await query('SELECT * FROM bets WHERE id = $1', [betId]);
	if (betResult.rows.length === 0) notFound();
	const bet = betResult.rows[0];

	const optionsResult = await query(
		'SELECT id, bet_id, title, current_odds, total_amount FROM bet_options WHERE bet_id = $1 ORDER BY current_odds DESC',
		[betId],
	);
	const options: BetOption[] = optionsResult.rows.map((o) => ({
		id: o.id,
		betId: o.bet_id,
		title: o.title,
		currentOdds: Number.parseFloat(o.current_odds),
		totalAmount: Number.parseFloat(o.total_amount),
	}));

	const historyResult = await query(
		`SELECT bh.recorded_at, bh.odds, bo.title AS option_title
		 FROM bet_history bh
		 JOIN bet_options bo ON bo.id = bh.option_id
		 WHERE bh.bet_id = $1
		 ORDER BY bh.recorded_at ASC`,
		[betId],
	);

	const chartDataMap = new Map<string, ChartDataPoint>();
	for (const row of historyResult.rows) {
		const ts = new Date(row.recorded_at).toISOString();
		if (!chartDataMap.has(ts)) {
			chartDataMap.set(ts, { timestamp: ts });
		}
		const point = chartDataMap.get(ts);
		if (point) {
			point[row.option_title] = Number.parseFloat(row.odds);
		}
	}
	const chartData = Array.from(chartDataMap.values());
	const optionNames = options.map((o) => o.title);

	const session = await getSession();
	let userCoins = 0;
	if (session) {
		const userResult = await query('SELECT coins FROM users WHERE id = $1', [session.userId]);
		if (userResult.rows.length > 0) {
			userCoins = Number.parseFloat(userResult.rows[0].coins);
		}
	}

	return (
		<Container size="xl" py="lg">
			<Flex gap="xl" direction={{ base: 'column', md: 'row' }}>
				<Box style={{ flex: '1 1 0%', minWidth: 0 }}>
					<Stack gap="lg">
						<div>
							<Group gap="sm" mb="sm">
								<Badge
									color={
										bet.status === 'open' ? 'teal' : bet.status === 'resolved' ? 'blue' : 'red'
									}
									variant="light"
									size="sm"
									radius="sm"
								>
									{bet.status}
								</Badge>
								{bet.labels.map((label: string) => (
									<Badge key={label} variant="outline" size="sm" color="gray" radius="sm">
										{label}
									</Badge>
								))}
							</Group>
							<Title order={2} c="white" lh={1.3}>
								{bet.title}
							</Title>
							<Flex gap="lg" mt="sm">
								<Text size="sm" c="var(--pm-text-secondary)">
									${Number.parseFloat(bet.total_volume).toLocaleString()} Vol.
								</Text>
								{bet.resolution_date && (
									<Text size="sm" c="var(--pm-text-secondary)">
										Resolves{' '}
										{new Date(bet.resolution_date).toLocaleDateString('en-US', {
											year: 'numeric',
											month: 'short',
											day: 'numeric',
										})}
									</Text>
								)}
							</Flex>
						</div>

						<OddsChart data={chartData} optionNames={optionNames} />

						<Box>
							<Text fw={600} mb="sm" c="white">
								Outcomes
							</Text>
							<Stack gap="xs">
								{options.map((option, i) => (
									<BetOptionRow
										key={option.id}
										title={option.title}
										odds={option.currentOdds}
										index={i}
									/>
								))}
							</Stack>
						</Box>

						{bet.description && (
							<Box
								p="lg"
								style={{
									backgroundColor: 'var(--pm-surface)',
									border: '1px solid var(--pm-border)',
									borderRadius: 12,
								}}
							>
								<Text fw={600} mb="sm" c="white">
									About
								</Text>
								<Text
									size="sm"
									c="var(--pm-text-secondary)"
									style={{ whiteSpace: 'pre-wrap', lineHeight: 1.7 }}
								>
									{bet.description}
								</Text>
							</Box>
						)}
					</Stack>
				</Box>

				<Box style={{ flex: '0 0 380px' }}>
					{session && bet.status === 'open' ? (
						<PlaceBetForm betId={betId} options={options} userCoins={userCoins} />
					) : !session ? (
						<Box
							p="lg"
							ta="center"
							style={{
								backgroundColor: 'var(--pm-surface)',
								border: '1px solid var(--pm-border)',
								borderRadius: 16,
							}}
						>
							<Text c="var(--pm-text-secondary)">Sign in to trade</Text>
						</Box>
					) : null}
				</Box>
			</Flex>
		</Container>
	);
}
