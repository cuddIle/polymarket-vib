import { renderWithProviders } from '@/__tests__/test-utils';
import type { Bet } from '@/types/bet';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BetGrid } from './BetGrid';

vi.mock('next/link', () => ({
	default: ({ children, href, ...rest }: any) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

const mockBet: Bet = {
	id: 1,
	title: 'Will BTC exceed $150K?',
	description: 'Test',
	labels: ['crypto'],
	status: 'open',
	totalVolume: 1000,
	resolutionDate: null,
	resolvedOptionId: null,
	createdAt: '2025-01-01',
	updatedAt: '2025-01-01',
	options: [
		{ id: 1, betId: 1, title: 'Yes', currentOdds: 60, totalAmount: 600 },
		{ id: 2, betId: 1, title: 'No', currentOdds: 40, totalAmount: 400 },
	],
};

describe('BetGrid', () => {
	it('renders empty state when no bets', () => {
		renderWithProviders(<BetGrid bets={[]} />);
		expect(screen.getByText('No markets found')).toBeInTheDocument();
		expect(screen.getByText('Try a different filter or check back later')).toBeInTheDocument();
	});

	it('renders bet cards', () => {
		renderWithProviders(<BetGrid bets={[mockBet]} />);
		expect(screen.getByText('Will BTC exceed $150K?')).toBeInTheDocument();
	});

	it('renders multiple bet cards', () => {
		const bets = [mockBet, { ...mockBet, id: 2, title: 'Will AI pass Turing Test?' }];
		renderWithProviders(<BetGrid bets={bets} />);
		expect(screen.getByText('Will BTC exceed $150K?')).toBeInTheDocument();
		expect(screen.getByText('Will AI pass Turing Test?')).toBeInTheDocument();
	});
});
