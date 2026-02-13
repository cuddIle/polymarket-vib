import { renderWithProviders } from '@/__tests__/test-utils';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { BetTable } from './BetTable';

vi.mock('next/link', () => ({
	default: ({ children, href, ...rest }: any) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

const mockBets = [
	{
		id: 1,
		title: 'Will BTC exceed $150K?',
		status: 'open',
		totalVolume: 5000,
		createdAt: '2025-01-15T10:00:00Z',
	},
	{
		id: 2,
		title: 'AI Turing Test',
		status: 'resolved',
		totalVolume: 12000,
		createdAt: '2025-01-10T10:00:00Z',
	},
	{
		id: 3,
		title: 'S&P 500 7000',
		status: 'closed',
		totalVolume: 0,
		createdAt: '2025-01-05T10:00:00Z',
	},
];

describe('BetTable', () => {
	it('renders empty state when no bets', () => {
		renderWithProviders(<BetTable bets={[]} />);
		expect(screen.getByText('No markets yet')).toBeInTheDocument();
	});

	it('renders table headers', () => {
		renderWithProviders(<BetTable bets={mockBets} />);
		expect(screen.getByText('Title')).toBeInTheDocument();
		expect(screen.getByText('Status')).toBeInTheDocument();
		expect(screen.getByText('Volume')).toBeInTheDocument();
		expect(screen.getByText('Created')).toBeInTheDocument();
		expect(screen.getByText('Actions')).toBeInTheDocument();
	});

	it('renders bet titles', () => {
		renderWithProviders(<BetTable bets={mockBets} />);
		expect(screen.getByText('Will BTC exceed $150K?')).toBeInTheDocument();
		expect(screen.getByText('AI Turing Test')).toBeInTheDocument();
	});

	it('renders status badges', () => {
		renderWithProviders(<BetTable bets={mockBets} />);
		expect(screen.getByText('open')).toBeInTheDocument();
		expect(screen.getByText('resolved')).toBeInTheDocument();
		expect(screen.getByText('closed')).toBeInTheDocument();
	});

	it('renders formatted volume', () => {
		renderWithProviders(<BetTable bets={mockBets} />);
		expect(screen.getByText('5,000')).toBeInTheDocument();
		expect(screen.getByText('12,000')).toBeInTheDocument();
	});

	it('renders edit links', () => {
		renderWithProviders(<BetTable bets={mockBets} />);
		const editLinks = screen.getAllByText('Edit');
		expect(editLinks).toHaveLength(3);
		expect(editLinks[0].closest('a')).toHaveAttribute('href', '/admin/bets/1');
	});
});
