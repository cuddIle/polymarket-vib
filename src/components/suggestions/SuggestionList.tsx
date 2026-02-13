import type { Suggestion } from '@/types/suggestion';
import { Badge, Box, Group, Stack, Text } from '@mantine/core';

interface SuggestionListProps {
	suggestions: Suggestion[];
}

const STATUS_COLORS: Record<string, string> = {
	pending: 'yellow',
	approved: 'green',
	rejected: 'red',
};

export function SuggestionList({ suggestions }: SuggestionListProps) {
	if (suggestions.length === 0) {
		return (
			<Text c="var(--pm-text-secondary)" ta="center" py="xl">
				No suggestions yet
			</Text>
		);
	}

	return (
		<Stack gap="sm">
			{suggestions.map((s) => (
				<Box
					key={s.id}
					p="md"
					style={{
						backgroundColor: 'var(--pm-surface)',
						border: '1px solid var(--pm-border)',
						borderRadius: 10,
					}}
				>
					<Group justify="space-between" mb="xs">
						<Text fw={600} c="var(--pm-text)">
							{s.title}
						</Text>
						<Badge color={STATUS_COLORS[s.status]} variant="light" size="sm">
							{s.status}
						</Badge>
					</Group>
					{s.description && (
						<Text size="sm" c="var(--pm-text-secondary)" mb="xs">
							{s.description}
						</Text>
					)}
					{s.adminNotes && (
						<Text size="xs" c="var(--pm-blue)" mt="xs">
							Admin notes: {s.adminNotes}
						</Text>
					)}
					<Text size="xs" c="var(--pm-text-muted)">
						{new Date(s.createdAt).toLocaleDateString()}
					</Text>
				</Box>
			))}
		</Stack>
	);
}
