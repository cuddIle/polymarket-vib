import { BetFilters } from '@/components/bets/BetFilters';
import { BetGrid } from '@/components/bets/BetGrid';
import { query } from '@/lib/db';
import type { Bet } from '@/types/bet';
import { Container, Stack } from '@mantine/core';

interface HomeProps {
	searchParams: Promise<{ label?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
	const params = await searchParams;
	const label = params.label;

	let queryText = `
		SELECT b.*,
			COALESCE(json_agg(
				json_build_object(
					'id', bo.id,
					'title', bo.title,
					'currentOdds', bo.current_odds,
					'totalAmount', bo.total_amount
				) ORDER BY bo.current_odds DESC
			) FILTER (WHERE bo.id IS NOT NULL), '[]') AS options
		FROM bets b
		LEFT JOIN bet_options bo ON bo.bet_id = b.id
		WHERE b.status = 'open'
	`;
	const queryParams: unknown[] = [];

	if (label) {
		queryText += ' AND $1 = ANY(b.labels)';
		queryParams.push(label);
	}

	queryText += ' GROUP BY b.id ORDER BY b.created_at DESC';

	const result = await query(queryText, queryParams);
	const bets: Bet[] = result.rows.map((row) => ({
		id: row.id,
		title: row.title,
		description: row.description,
		labels: row.labels,
		status: row.status,
		totalVolume: Number.parseFloat(row.total_volume),
		resolutionDate: row.resolution_date,
		resolvedOptionId: row.resolved_option_id,
		createdAt: row.created_at,
		updatedAt: row.updated_at,
		options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
	}));

	const labelsResult = await query(
		"SELECT DISTINCT unnest(labels) AS label FROM bets WHERE status = 'open' ORDER BY label",
	);
	const labels: string[] = labelsResult.rows.map((r) => r.label);

	return (
		<Container size="xl" py="lg">
			<Stack gap="md">
				<BetFilters labels={labels} />
				<BetGrid bets={bets} />
			</Stack>
		</Container>
	);
}
