import { BetForm } from '@/components/admin/BetForm';
import { ResolveBetModal } from '@/components/admin/ResolveBetModal';
import { query } from '@/lib/db';
import { Group, Stack, Title } from '@mantine/core';
import { notFound } from 'next/navigation';

interface EditBetPageProps {
	params: Promise<{ id: string }>;
}

export default async function EditBetPage({ params }: EditBetPageProps) {
	const { id } = await params;
	const betId = Number.parseInt(id);
	if (Number.isNaN(betId)) notFound();

	const betResult = await query('SELECT * FROM bets WHERE id = $1', [betId]);
	if (betResult.rows.length === 0) notFound();
	const bet = betResult.rows[0];

	const optionsResult = await query(
		'SELECT id, title, current_odds FROM bet_options WHERE bet_id = $1 ORDER BY current_odds DESC',
		[betId],
	);

	const betData = {
		id: bet.id,
		title: bet.title,
		description: bet.description,
		labels: bet.labels,
		resolutionDate: bet.resolution_date,
	};

	const options = optionsResult.rows.map((o) => ({
		id: o.id,
		title: o.title,
		currentOdds: Number.parseFloat(o.current_odds),
	}));

	const labelsResult = await query(
		'SELECT DISTINCT unnest(labels) AS label FROM bets ORDER BY label',
	);
	const existingLabels = labelsResult.rows.map((r) => r.label as string);

	return (
		<Stack gap="lg">
			<Group justify="space-between">
				<Title order={2}>Edit Market</Title>
				{bet.status === 'open' && <ResolveBetModal betId={betId} options={options} />}
			</Group>
			<BetForm bet={betData} existingLabels={existingLabels} />
		</Stack>
	);
}
