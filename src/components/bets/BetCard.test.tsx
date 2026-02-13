import { renderWithProviders } from '@/__tests__/test-utils';
import type { Bet } from '@/types/bet';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BetCard } from './BetCard';

vi.mock('next/link', () => ({
	default: ({ children, href, ...rest }: any) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

const binaryBet: Bet = {
	id: 1,
	title: 'Will BTC exceed $150K?',
	description: 'Bitcoin price prediction',
	labels: ['crypto', 'finance'],
	status: 'open',
	totalVolume: 5000,
	resolutionDate: null,
	resolvedOptionId: null,
	createdAt: '2025-01-01',
	updatedAt: '2025-01-01',
	options: [
		{ id: 1, betId: 1, title: 'Yes', currentOdds: 65, totalAmount: 3250 },
		{ id: 2, betId: 1, title: 'No', currentOdds: 35, totalAmount: 1750 },
	],
};

const multiBet: Bet = {
	id: 2,
	title: 'FIFA 2026 Winner',
	description: 'World Cup prediction',
	labels: ['sports'],
	status: 'open',
	totalVolume: 100000,
	resolutionDate: null,
	resolvedOptionId: null,
	createdAt: '2025-01-01',
	updatedAt: '2025-01-01',
	options: [
		{ id: 1, betId: 2, title: 'Brazil', currentOdds: 25, totalAmount: 25000 },
		{ id: 2, betId: 2, title: 'France', currentOdds: 20, totalAmount: 20000 },
		{ id: 3, betId: 2, title: 'Argentina', currentOdds: 20, totalAmount: 20000 },
		{ id: 4, betId: 2, title: 'Germany', currentOdds: 15, totalAmount: 15000 },
		{ id: 5, betId: 2, title: 'Spain', currentOdds: 10, totalAmount: 10000 },
		{ id: 6, betId: 2, title: 'Other', currentOdds: 10, totalAmount: 10000 },
	],
};

describe('BetCard', () => {
	it('renders bet title', () => {
		renderWithProviders(<BetCard bet={binaryBet} />);
		expect(screen.getByText('Will BTC exceed $150K?')).toBeInTheDocument();
	});

	it('renders labels', () => {
		renderWithProviders(<BetCard bet={binaryBet} />);
		expect(screen.getByText('crypto')).toBeInTheDocument();
		expect(screen.getByText('finance')).toBeInTheDocument();
	});

	it('renders volume formatted with k suffix', () => {
		renderWithProviders(<BetCard bet={binaryBet} />);
		expect(screen.getByText('$5.0k Vol.')).toBeInTheDocument();
	});

	it('renders volume formatted with m suffix for large volumes', () => {
		const largeBet = { ...binaryBet, totalVolume: 2500000 };
		renderWithProviders(<BetCard bet={largeBet} />);
		expect(screen.getByText('$2.5m Vol.')).toBeInTheDocument();
	});

	it('renders small volumes without suffix', () => {
		const smallBet = { ...binaryBet, totalVolume: 500 };
		renderWithProviders(<BetCard bet={smallBet} />);
		expect(screen.getByText('$500 Vol.')).toBeInTheDocument();
	});

	it('renders binary options with Yes/No and percentages', () => {
		renderWithProviders(<BetCard bet={binaryBet} />);
		expect(screen.getByText('65%')).toBeInTheDocument();
		expect(screen.getByText('35%')).toBeInTheDocument();
		expect(screen.getByText('Yes')).toBeInTheDocument();
		expect(screen.getByText('No')).toBeInTheDocument();
	});

	it('renders multi options with titles and percentages', () => {
		renderWithProviders(<BetCard bet={multiBet} />);
		expect(screen.getByText('Brazil')).toBeInTheDocument();
		expect(screen.getByText('France')).toBeInTheDocument();
		expect(screen.getByText('Argentina')).toBeInTheDocument();
		expect(screen.getByText('Germany')).toBeInTheDocument();
	});

	it('shows +N more for multi options exceeding 4', () => {
		renderWithProviders(<BetCard bet={multiBet} />);
		expect(screen.getByText('+2 more')).toBeInTheDocument();
	});

	it('links to the bet detail page', () => {
		renderWithProviders(<BetCard bet={binaryBet} />);
		const link = screen.getByRole('link');
		expect(link).toHaveAttribute('href', '/bet/1');
	});

	it('limits labels shown to 2', () => {
		const manyLabelsBet = { ...binaryBet, labels: ['a', 'b', 'c', 'd'] };
		renderWithProviders(<BetCard bet={manyLabelsBet} />);
		expect(screen.getByText('a')).toBeInTheDocument();
		expect(screen.getByText('b')).toBeInTheDocument();
		expect(screen.queryByText('c')).not.toBeInTheDocument();
	});
});
