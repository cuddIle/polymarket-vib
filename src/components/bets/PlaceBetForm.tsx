'use client';

import { calculatePayout, oddsToMultiplier } from '@/lib/odds';
import type { BetOption } from '@/types/bet';
import { Box, Button, Flex, NumberInput, Stack, Text, UnstyledButton } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

interface PlaceBetFormProps {
	betId: number;
	options: BetOption[];
	userCoins: number;
}

export function PlaceBetForm({ betId, options, userCoins }: PlaceBetFormProps) {
	const router = useRouter();
	const [selectedOption, setSelectedOption] = useState<string>('');
	const [amount, setAmount] = useState<number | string>(10);
	const [loading, setLoading] = useState(false);

	const selectedOpt = options.find((o) => o.id.toString() === selectedOption);
	const numAmount = typeof amount === 'string' ? 0 : amount;
	const payout =
		selectedOpt && numAmount > 0 ? calculatePayout(numAmount, selectedOpt.currentOdds) : 0;

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!selectedOption || numAmount <= 0) return;

		setLoading(true);
		try {
			const res = await fetch('/api/place-bet', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({
					betId,
					optionId: Number.parseInt(selectedOption),
					amount: numAmount,
				}),
			});

			const data = await res.json();
			if (!res.ok) {
				notifications.show({
					title: 'Error',
					message: data.error || 'Failed to place bet',
					color: 'red',
				});
				return;
			}

			notifications.show({
				title: 'Bet Placed!',
				message: `You bet ${numAmount} coins. Potential payout: ${data.potentialPayout.toFixed(2)} coins`,
				color: 'teal',
			});

			setSelectedOption('');
			setAmount(10);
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
		<Box
			p="lg"
			style={{
				backgroundColor: 'var(--pm-surface)',
				border: '1px solid var(--pm-border)',
				borderRadius: 16,
				position: 'sticky',
				top: 72,
			}}
		>
			<Text fw={600} mb="md" c="white">
				Trade
			</Text>
			<form onSubmit={handleSubmit}>
				<Stack gap="sm">
					<Text size="xs" c="var(--pm-text-secondary)" fw={500}>
						Outcome
					</Text>
					<Stack gap={6}>
						{options.map((option) => {
							const isSelected = option.id.toString() === selectedOption;
							const isYes = option.title.toLowerCase() === 'yes';
							const isNo = option.title.toLowerCase() === 'no';
							let borderColor = 'var(--pm-border)';
							let bgColor = 'var(--pm-bg)';
							if (isSelected) {
								borderColor = isYes ? 'var(--pm-green)' : isNo ? 'var(--pm-red)' : 'var(--pm-blue)';
								bgColor = isYes
									? 'var(--pm-green-bg)'
									: isNo
										? 'var(--pm-red-bg)'
										: 'rgba(51, 154, 240, 0.12)';
							}
							return (
								<UnstyledButton
									key={option.id}
									onClick={() => setSelectedOption(option.id.toString())}
									style={{
										padding: '10px 14px',
										borderRadius: 10,
										border: `2px solid ${borderColor}`,
										backgroundColor: bgColor,
										transition: 'all 150ms ease',
									}}
								>
									<Flex justify="space-between" align="center">
										<Text size="sm" fw={500} c="white">
											{option.title}
										</Text>
										<Text size="sm" fw={700} c="var(--pm-text-secondary)">
											{option.currentOdds.toFixed(0)}% ({oddsToMultiplier(option.currentOdds)})
										</Text>
									</Flex>
								</UnstyledButton>
							);
						})}
					</Stack>

					<NumberInput
						label="Amount"
						placeholder="Enter amount"
						value={amount}
						onChange={setAmount}
						min={1}
						max={userCoins}
						decimalScale={2}
						mt="xs"
						styles={{
							input: {
								backgroundColor: 'var(--pm-bg)',
								border: '1px solid var(--pm-border)',
							},
						}}
					/>

					{selectedOpt && numAmount > 0 && (
						<Stack gap={4} p="sm" style={{ backgroundColor: 'var(--pm-bg)', borderRadius: 8 }}>
							<Flex justify="space-between">
								<Text size="xs" c="var(--pm-text-secondary)">
									Avg price
								</Text>
								<Text size="xs" c="white" fw={500}>
									{(selectedOpt.currentOdds / 100).toFixed(2)}
								</Text>
							</Flex>
							<Flex justify="space-between">
								<Text size="xs" c="var(--pm-text-secondary)">
									Potential return
								</Text>
								<Text size="xs" c="var(--pm-green)" fw={600}>
									{payout.toFixed(2)} coins (+{(payout - numAmount).toFixed(2)})
								</Text>
							</Flex>
						</Stack>
					)}

					<Flex justify="space-between" align="center">
						<Text size="xs" c="var(--pm-text-secondary)">
							Balance
						</Text>
						<Text size="xs" c="white" fw={500}>
							{userCoins.toLocaleString()} coins
						</Text>
					</Flex>

					<Button
						type="submit"
						loading={loading}
						disabled={!selectedOption || numAmount <= 0}
						fullWidth
						size="md"
						radius="lg"
						color={
							selectedOpt?.title.toLowerCase() === 'yes'
								? 'teal'
								: selectedOpt?.title.toLowerCase() === 'no'
									? 'red'
									: 'blue'
						}
					>
						{selectedOpt ? `Buy ${selectedOpt.title}` : 'Select an outcome'}
					</Button>
				</Stack>
			</form>
		</Box>
	);
}
