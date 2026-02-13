import { BetTable } from '@/components/admin/BetTable';
import { query } from '@/lib/db';
import { Badge, Box, Group, SimpleGrid, Stack, Text, Title } from '@mantine/core';

export default async function AdminDashboard() {
	const [usersCount, betsOpen, betsClosed, suggestionsCount] = await Promise.all([
		query('SELECT COUNT(*) FROM users'),
		query("SELECT COUNT(*) FROM bets WHERE status = 'open'"),
		query("SELECT COUNT(*) FROM bets WHERE status = 'resolved'"),
		query("SELECT COUNT(*) FROM suggestions WHERE status = 'pending'"),
	]);

	const stats = [
		{ label: 'Total Users', value: usersCount.rows[0].count, color: 'blue' },
		{ label: 'Open Markets', value: betsOpen.rows[0].count, color: 'green' },
		{ label: 'Resolved', value: betsClosed.rows[0].count, color: 'gray' },
		{ label: 'Pending Suggestions', value: suggestionsCount.rows[0].count, color: 'yellow' },
	];

	const betsResult = await query(
		`SELECT b.*,
			COALESCE(json_agg(
				json_build_object('id', bo.id, 'title', bo.title, 'currentOdds', bo.current_odds)
				ORDER BY bo.current_odds DESC
			) FILTER (WHERE bo.id IS NOT NULL), '[]') AS options
		FROM bets b
		LEFT JOIN bet_options bo ON bo.bet_id = b.id
		GROUP BY b.id
		ORDER BY b.created_at DESC`,
	);

	const bets = betsResult.rows.map((row) => ({
		id: row.id,
		title: row.title,
		status: row.status,
		totalVolume: Number.parseFloat(row.total_volume),
		createdAt: row.created_at,
		options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
	}));

	return (
		<Stack gap="lg">
			<Title order={2} c="var(--pm-text)">
				Admin Dashboard
			</Title>
			<SimpleGrid cols={{ base: 2, md: 4 }} spacing="md">
				{stats.map((stat) => (
					<Box
						key={stat.label}
						p="lg"
						style={{
							backgroundColor: 'var(--pm-surface)',
							border: '1px solid var(--pm-border)',
							borderRadius: 10,
						}}
					>
						<Text size="sm" c="var(--pm-text-secondary)">
							{stat.label}
						</Text>
						<Group gap="xs" mt="xs">
							<Text size="xl" fw={700} c="var(--pm-text)">
								{stat.value}
							</Text>
							<Badge color={stat.color} variant="dot" size="sm" />
						</Group>
					</Box>
				))}
			</SimpleGrid>
			<Title order={3} c="var(--pm-text)">
				All Markets
			</Title>
			<BetTable bets={bets} />
		</Stack>
	);
}
