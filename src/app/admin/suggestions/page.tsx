import { SuggestionTable } from '@/components/admin/SuggestionTable';
import { query } from '@/lib/db';
import type { Suggestion } from '@/types/suggestion';
import { Stack, Title } from '@mantine/core';

export default async function AdminSuggestionsPage() {
	const result = await query(
		`SELECT s.*, u.username
		 FROM suggestions s
		 JOIN users u ON u.id = s.user_id
		 ORDER BY
			CASE s.status WHEN 'pending' THEN 0 ELSE 1 END,
			s.created_at DESC`,
	);

	const suggestions: Suggestion[] = result.rows.map((s) => ({
		id: s.id,
		userId: s.user_id,
		username: s.username,
		title: s.title,
		description: s.description,
		status: s.status,
		adminNotes: s.admin_notes,
		createdAt: s.created_at,
	}));

	return (
		<Stack gap="lg">
			<Title order={2} c="var(--pm-text)">
				Manage Suggestions
			</Title>
			<SuggestionTable suggestions={suggestions} />
		</Stack>
	);
}
