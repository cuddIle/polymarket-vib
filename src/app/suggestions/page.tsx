import { SuggestionForm } from '@/components/suggestions/SuggestionForm';
import { SuggestionList } from '@/components/suggestions/SuggestionList';
import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import type { Suggestion } from '@/types/suggestion';
import { Container, Stack, Title } from '@mantine/core';
import { redirect } from 'next/navigation';

export default async function SuggestionsPage() {
	const session = await getSession();
	if (!session) redirect('/login');

	const result = await query(
		'SELECT * FROM suggestions WHERE user_id = $1 ORDER BY created_at DESC',
		[session.userId],
	);

	const suggestions: Suggestion[] = result.rows.map((s) => ({
		id: s.id,
		userId: s.user_id,
		title: s.title,
		description: s.description,
		status: s.status,
		adminNotes: s.admin_notes,
		createdAt: s.created_at,
	}));

	return (
		<Container size="md" py="xl">
			<Stack gap="lg">
				<Title order={2} c="var(--pm-text)">
					Suggestions
				</Title>
				<SuggestionForm />
				<Title order={4} c="var(--pm-text)">
					Your Suggestions
				</Title>
				<SuggestionList suggestions={suggestions} />
			</Stack>
		</Container>
	);
}
