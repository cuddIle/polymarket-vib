'use client';

import { Anchor, Badge, Table, Text } from '@mantine/core';
import Link from 'next/link';

interface BetRow {
	id: number;
	title: string;
	status: string;
	totalVolume: number;
	createdAt: string;
}

interface BetTableProps {
	bets: BetRow[];
}

const STATUS_COLORS: Record<string, string> = {
	open: 'green',
	closed: 'red',
	resolved: 'blue',
};

export function BetTable({ bets }: BetTableProps) {
	if (bets.length === 0) {
		return (
			<Text c="var(--pm-text-secondary)" ta="center" py="xl">
				No markets yet
			</Text>
		);
	}

	return (
		<Table striped highlightOnHover>
			<Table.Thead>
				<Table.Tr>
					<Table.Th>Title</Table.Th>
					<Table.Th>Status</Table.Th>
					<Table.Th>Volume</Table.Th>
					<Table.Th>Created</Table.Th>
					<Table.Th>Actions</Table.Th>
				</Table.Tr>
			</Table.Thead>
			<Table.Tbody>
				{bets.map((bet) => (
					<Table.Tr key={bet.id}>
						<Table.Td maw={300}>
							<Text size="sm" truncate>
								{bet.title}
							</Text>
						</Table.Td>
						<Table.Td>
							<Badge color={STATUS_COLORS[bet.status]} variant="light" size="sm">
								{bet.status}
							</Badge>
						</Table.Td>
						<Table.Td>
							<Text size="sm">{bet.totalVolume.toLocaleString()}</Text>
						</Table.Td>
						<Table.Td>
							<Text size="sm" c="var(--pm-text-secondary)">
								{new Date(bet.createdAt).toLocaleDateString()}
							</Text>
						</Table.Td>
						<Table.Td>
							<Anchor component={Link} href={`/admin/bets/${bet.id}`} size="sm" c="var(--pm-blue)">
								Edit
							</Anchor>
						</Table.Td>
					</Table.Tr>
				))}
			</Table.Tbody>
		</Table>
	);
}
