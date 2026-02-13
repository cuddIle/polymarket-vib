'use client';

import { Button, Modal, Radio, Stack, Text } from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface Option {
	id: number;
	title: string;
	currentOdds: number;
}

interface ResolveBetModalProps {
	betId: number;
	options: Option[];
}

export function ResolveBetModal({ betId, options }: ResolveBetModalProps) {
	const router = useRouter();
	const [opened, { open, close }] = useDisclosure(false);
	const [selectedOption, setSelectedOption] = useState<string>('');
	const [loading, setLoading] = useState(false);

	const handleResolve = async () => {
		if (!selectedOption) return;
		setLoading(true);

		try {
			const res = await fetch(`/api/bets/${betId}/resolve`, {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ winningOptionId: Number.parseInt(selectedOption) }),
			});

			if (!res.ok) {
				const data = await res.json();
				notifications.show({
					title: 'Error',
					message: data.error || 'Failed to resolve',
					color: 'red',
				});
				return;
			}

			notifications.show({
				title: 'Resolved!',
				message: 'Market has been resolved and payouts distributed',
				color: 'green',
			});

			close();
			router.refresh();
		} catch {
			notifications.show({
				title: 'Error',
				message: 'Something went wrong',
				color: 'red',
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<>
			<Button color="orange" onClick={open}>
				Resolve Market
			</Button>
			<Modal opened={opened} onClose={close} title="Resolve Market" centered>
				<Stack gap="md">
					<Text size="sm" c="var(--pm-text-secondary)">
						Select the winning outcome. This will distribute payouts to all winning bets and cannot
						be undone.
					</Text>
					<Radio.Group
						value={selectedOption}
						onChange={setSelectedOption}
						label="Winning outcome"
						withAsterisk
					>
						<Stack gap="xs" mt="xs">
							{options.map((option) => (
								<Radio
									key={option.id}
									value={option.id.toString()}
									label={`${option.title} (${option.currentOdds.toFixed(1)}%)`}
								/>
							))}
						</Stack>
					</Radio.Group>
					<Button
						color="orange"
						onClick={handleResolve}
						loading={loading}
						disabled={!selectedOption}
						fullWidth
					>
						Confirm Resolution
					</Button>
				</Stack>
			</Modal>
		</>
	);
}
