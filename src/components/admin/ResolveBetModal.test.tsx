import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ResolveBetModal } from './ResolveBetModal';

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

const options = [
	{ id: 1, title: 'Yes', currentOdds: 60 },
	{ id: 2, title: 'No', currentOdds: 40 },
];

describe('ResolveBetModal', () => {
	it('renders the resolve button', () => {
		renderWithProviders(<ResolveBetModal betId={1} options={options} />);
		expect(screen.getByRole('button', { name: 'Resolve Market' })).toBeInTheDocument();
	});

	it('opens modal when clicking resolve button', async () => {
		const user = userEvent.setup();
		renderWithProviders(<ResolveBetModal betId={1} options={options} />);

		await user.click(screen.getByRole('button', { name: 'Resolve Market' }));

		await waitFor(() => {
			expect(
				screen.getByText(
					'Select the winning outcome. This will distribute payouts to all winning bets and cannot be undone.',
				),
			).toBeInTheDocument();
		});
	});

	it('shows options as radio buttons in modal', async () => {
		const user = userEvent.setup();
		renderWithProviders(<ResolveBetModal betId={1} options={options} />);

		await user.click(screen.getByRole('button', { name: 'Resolve Market' }));

		await waitFor(() => {
			expect(screen.getByText('Yes (60.0%)')).toBeInTheDocument();
			expect(screen.getByText('No (40.0%)')).toBeInTheDocument();
		});
	});

	it('confirm button is disabled when no option selected', async () => {
		const user = userEvent.setup();
		renderWithProviders(<ResolveBetModal betId={1} options={options} />);

		await user.click(screen.getByRole('button', { name: 'Resolve Market' }));

		await waitFor(() => {
			expect(screen.getByRole('button', { name: 'Confirm Resolution' })).toBeDisabled();
		});
	});

	it('resolves bet on confirmation', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ success: true }),
		} as Response);

		renderWithProviders(<ResolveBetModal betId={1} options={options} />);

		await user.click(screen.getByRole('button', { name: 'Resolve Market' }));
		await waitFor(() => {
			expect(screen.getByText('Yes (60.0%)')).toBeInTheDocument();
		});

		await user.click(screen.getByText('Yes (60.0%)'));
		await user.click(screen.getByRole('button', { name: 'Confirm Resolution' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/bets/1/resolve',
				expect.objectContaining({
					method: 'POST',
					body: JSON.stringify({ winningOptionId: 1 }),
				}),
			);
		});

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Resolved!' }),
			);
		});
	});

	it('shows error on failed resolution', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Bet is not open' }),
		} as Response);

		renderWithProviders(<ResolveBetModal betId={1} options={options} />);

		await user.click(screen.getByRole('button', { name: 'Resolve Market' }));
		await waitFor(() => {
			expect(screen.getByText('Yes (60.0%)')).toBeInTheDocument();
		});

		await user.click(screen.getByText('Yes (60.0%)'));
		await user.click(screen.getByRole('button', { name: 'Confirm Resolution' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ message: 'Bet is not open', color: 'red' }),
			);
		});
	});
});
