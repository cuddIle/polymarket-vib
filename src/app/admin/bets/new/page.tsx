import { BetForm } from '@/components/admin/BetForm';
import { query } from '@/lib/db';
import { Stack, Title } from '@mantine/core';

interface NewBetPageProps {
	searchParams: Promise<{ suggestionId?: string; title?: string; description?: string }>;
}

export default async function NewBetPage({ searchParams }: NewBetPageProps) {
	const params = await searchParams;

	const labelsResult = await query(
		'SELECT DISTINCT unnest(labels) AS label FROM bets ORDER BY label',
	);
	const existingLabels = labelsResult.rows.map((r) => r.label as string);

	return (
		<Stack gap="lg">
			<Title order={2}>Create Market</Title>
			<BetForm
				existingLabels={existingLabels}
				suggestionId={params.suggestionId ? Number(params.suggestionId) : undefined}
				initialTitle={params.title}
				initialDescription={params.description}
			/>
		</Stack>
	);
}
