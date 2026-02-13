import { renderWithProviders } from '@/__tests__/test-utils';
import type { BetOption } from '@/types/bet';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaceBetForm } from './PlaceBetForm';

const mockRefresh = vi.fn();
const mockNotificationsShow = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: vi.fn(), refresh: mockRefresh }),
}));

vi.mock('@mantine/notifications', () => ({
	notifications: {
		show: (...args: unknown[]) => mockNotificationsShow(...args),
	},
}));

beforeEach(() => {
	vi.stubGlobal('fetch', vi.fn());
	vi.clearAllMocks();
});

afterEach(() => {
	vi.restoreAllMocks();
});

const options: BetOption[] = [
	{ id: 1, betId: 1, title: 'Yes', currentOdds: 60, totalAmount: 600 },
	{ id: 2, betId: 1, title: 'No', currentOdds: 40, totalAmount: 400 },
];

describe('PlaceBetForm', () => {
	it('renders the trade form', () => {
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);
		expect(screen.getByText('Trade')).toBeInTheDocument();
		expect(screen.getByText('Outcome')).toBeInTheDocument();
	});

	it('renders option buttons', () => {
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);
		expect(screen.getByText('Yes')).toBeInTheDocument();
		expect(screen.getByText('No')).toBeInTheDocument();
	});

	it('shows user balance', () => {
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);
		expect(screen.getByText('500 coins')).toBeInTheDocument();
	});

	it('submit button shows "Select an outcome" when no option selected', () => {
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);
		expect(screen.getByRole('button', { name: 'Select an outcome' })).toBeInTheDocument();
	});

	it('submit button changes to "Buy Yes" after selecting Yes', async () => {
		const user = userEvent.setup();
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);

		await user.click(screen.getByText('Yes'));

		await waitFor(() => {
			expect(screen.getByRole('button', { name: 'Buy Yes' })).toBeInTheDocument();
		});
	});

	it('shows potential return after selecting an option', async () => {
		const user = userEvent.setup();
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);

		await user.click(screen.getByText('Yes'));

		await waitFor(() => {
			expect(screen.getByText('Potential return')).toBeInTheDocument();
		});
	});

	it('submits bet and shows success notification', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true, newBalance: 490, potentialPayout: 16.67 }),
		} as Response);

		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);

		await user.click(screen.getByText('Yes'));
		await user.click(screen.getByRole('button', { name: 'Buy Yes' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Bet Placed!' }),
			);
		});
		expect(mockRefresh).toHaveBeenCalled();
	});

	it('shows error notification on failed bet', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Insufficient balance' }),
		} as Response);

		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);

		await user.click(screen.getByText('Yes'));
		await user.click(screen.getByRole('button', { name: 'Buy Yes' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ message: 'Insufficient balance', color: 'red' }),
			);
		});
	});

	it('shows error notification on network failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);

		await user.click(screen.getByText('Yes'));
		await user.click(screen.getByRole('button', { name: 'Buy Yes' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ message: 'Something went wrong' }),
			);
		});
	});

	it('displays odds and multiplier for each option', () => {
		renderWithProviders(<PlaceBetForm betId={1} options={options} userCoins={500} />);
		expect(screen.getByText('60% (1.67x)')).toBeInTheDocument();
		expect(screen.getByText('40% (2.50x)')).toBeInTheDocument();
	});
});
