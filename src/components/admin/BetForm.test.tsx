import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BetForm } from './BetForm';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockNotificationsShow = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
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

describe('BetForm - Create Mode', () => {
	it('renders create form with default options', () => {
		renderWithProviders(<BetForm />);
		expect(screen.getByText('Options')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Create Market' })).toBeInTheDocument();
	});

	it('renders title and description fields', () => {
		renderWithProviders(<BetForm />);
		expect(screen.getByPlaceholderText('Market title')).toBeInTheDocument();
		expect(
			screen.getByPlaceholderText('Detailed description and resolution criteria'),
		).toBeInTheDocument();
	});

	it('renders add option button', () => {
		renderWithProviders(<BetForm />);
		expect(screen.getByRole('button', { name: '+ Add Option' })).toBeInTheDocument();
	});

	it('adds a new option when clicking add button', async () => {
		const user = userEvent.setup();
		renderWithProviders(<BetForm />);

		await user.click(screen.getByRole('button', { name: '+ Add Option' }));

		const optionInputs = screen.getAllByPlaceholderText(/Option \d+/);
		expect(optionInputs.length).toBe(3);
	});

	it('submits create request and redirects', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ bet: { id: 1 } }),
		} as Response);

		renderWithProviders(<BetForm />);

		await user.type(screen.getByPlaceholderText('Market title'), 'New Market');
		await user.click(screen.getByRole('button', { name: 'Create Market' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/bets',
				expect.objectContaining({
					method: 'POST',
				}),
			);
		});

		await waitFor(() => {
			expect(mockPush).toHaveBeenCalledWith('/admin');
		});
	});

	it('shows error notification on failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Title is required' }),
		} as Response);

		renderWithProviders(<BetForm />);

		await user.type(screen.getByPlaceholderText('Market title'), 'Test');
		await user.click(screen.getByRole('button', { name: 'Create Market' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Error', color: 'red' }),
			);
		});
	});
});

describe('BetForm - Edit Mode', () => {
	const existingBet = {
		id: 1,
		title: 'Existing Market',
		description: 'Description here',
		labels: ['crypto'],
		resolutionDate: '2025-12-31T00:00:00Z',
	};

	it('renders edit form with pre-filled values', () => {
		renderWithProviders(<BetForm bet={existingBet} />);
		expect(screen.getByDisplayValue('Existing Market')).toBeInTheDocument();
		expect(screen.getByDisplayValue('Description here')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Update Market' })).toBeInTheDocument();
	});

	it('does not show options section in edit mode', () => {
		renderWithProviders(<BetForm bet={existingBet} />);
		expect(screen.queryByText('Options')).not.toBeInTheDocument();
	});

	it('submits PUT request in edit mode', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ bet: { id: 1 } }),
		} as Response);

		renderWithProviders(<BetForm bet={existingBet} />);

		await user.click(screen.getByRole('button', { name: 'Update Market' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/bets/1',
				expect.objectContaining({
					method: 'PUT',
				}),
			);
		});
	});
});
