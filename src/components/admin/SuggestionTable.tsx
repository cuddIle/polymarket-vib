'use client';

import type { Suggestion } from '@/types/suggestion';
import { Badge, Button, Group, Table, Text, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface SuggestionTableProps {
	suggestions: Suggestion[];
}

const STATUS_COLORS: Record<string, string> = {
	pending: 'yellow',
	approved: 'green',
	rejected: 'red',
};

export function SuggestionTable({ suggestions }: SuggestionTableProps) {
	const router = useRouter();
	const [notes, setNotes] = useState<Record<number, string>>({});
	const [loadingId, setLoadingId] = useState<number | null>(null);

	const createMarketUrl = (s: Suggestion) => {
		const params = new URLSearchParams({
			suggestionId: String(s.id),
			title: s.title,
			description: s.description || '',
		});
		return `/admin/bets/new?${params.toString()}`;
	};

	const handleAction = async (id: number, status: 'approved' | 'rejected') => {
		setLoadingId(id);
		try {
			const res = await fetch(`/api/suggestions/${id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ status, adminNotes: notes[id] || '' }),
			});

			if (!res.ok) {
				notifications.show({ title: 'Error', message: 'Failed to update', color: 'red' });
				return;
			}

			notifications.show({
				title: 'Updated',
				message: `Suggestion ${status}`,
				color: status === 'approved' ? 'green' : 'red',
			});
			router.refresh();
		} catch {
			notifications.show({ title: 'Error', message: 'Something went wrong', color: 'red' });
		} finally {
			setLoadingId(null);
		}
	};

	if (suggestions.length === 0) {
		return (
			<Text c="var(--pm-text-secondary)" ta="center" py="xl">
				No suggestions yet
			</Text>
		);
	}

	return (
		<Table striped highlightOnHover>
			<Table.Thead>
				<Table.Tr>
					<Table.Th>User</Table.Th>
					<Table.Th>Title</Table.Th>
					<Table.Th>Description</Table.Th>
					<Table.Th>Status</Table.Th>
					<Table.Th>Notes</Table.Th>
					<Table.Th>Actions</Table.Th>
				</Table.Tr>
			</Table.Thead>
			<Table.Tbody>
				{suggestions.map((s) => (
					<Table.Tr key={s.id}>
						<Table.Td>
							<Text size="sm">{s.username || `User #${s.userId}`}</Text>
						</Table.Td>
						<Table.Td maw={200}>
							<Text size="sm" truncate>
								{s.title}
							</Text>
						</Table.Td>
						<Table.Td maw={200}>
							<Text size="xs" c="var(--pm-text-secondary)" truncate>
								{s.description}
							</Text>
						</Table.Td>
						<Table.Td>
							<Badge color={STATUS_COLORS[s.status]} variant="light" size="sm">
								{s.status}
							</Badge>
						</Table.Td>
						<Table.Td>
							{s.status === 'pending' ? (
								<Textarea
									placeholder="Admin notes"
									size="xs"
									value={notes[s.id] || ''}
									onChange={(e) => setNotes({ ...notes, [s.id]: e.currentTarget.value })}
									minRows={1}
								/>
							) : (
								<Text size="xs" c="var(--pm-text-secondary)">
									{s.adminNotes || '-'}
								</Text>
							)}
						</Table.Td>
						<Table.Td>
							{s.status === 'pending' && (
								<Group gap="xs" wrap="nowrap">
									<Button
										size="xs"
										color="blue"
										variant="light"
										component={Link}
										href={createMarketUrl(s)}
									>
										Create Market
									</Button>
									<Button
										size="xs"
										color="red"
										variant="outline"
										loading={loadingId === s.id}
										onClick={() => handleAction(s.id, 'rejected')}
									>
										Reject
									</Button>
								</Group>
							)}
						</Table.Td>
					</Table.Tr>
				))}
			</Table.Tbody>
		</Table>
	);
}
