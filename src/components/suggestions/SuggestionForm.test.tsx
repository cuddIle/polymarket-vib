import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SuggestionForm } from './SuggestionForm';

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

describe('SuggestionForm', () => {
	it('renders the form', () => {
		renderWithProviders(<SuggestionForm />);
		expect(screen.getByText('Suggest a Market')).toBeInTheDocument();
		expect(
			screen.getByPlaceholderText('e.g., Will team X win the championship?'),
		).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Submit Suggestion' })).toBeInTheDocument();
	});

	it('submit button is disabled when title is empty', () => {
		renderWithProviders(<SuggestionForm />);
		expect(screen.getByRole('button', { name: 'Submit Suggestion' })).toBeDisabled();
	});

	it('submit button is enabled when title has content', async () => {
		const user = userEvent.setup();
		renderWithProviders(<SuggestionForm />);

		await user.type(screen.getByPlaceholderText('e.g., Will team X win the championship?'), 'Test');
		expect(screen.getByRole('button', { name: 'Submit Suggestion' })).not.toBeDisabled();
	});

	it('submits suggestion and shows success notification', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ suggestion: { id: 1 } }),
		} as Response);

		renderWithProviders(<SuggestionForm />);

		await user.type(
			screen.getByPlaceholderText('e.g., Will team X win the championship?'),
			'NBA Bets',
		);
		await user.type(
			screen.getByPlaceholderText('Provide details about the market, resolution criteria, etc.'),
			'I want NBA game bets',
		);
		await user.click(screen.getByRole('button', { name: 'Submit Suggestion' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Success' }),
			);
		});
		expect(mockRefresh).toHaveBeenCalled();
	});

	it('shows error notification on failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Title is required' }),
		} as Response);

		renderWithProviders(<SuggestionForm />);

		await user.type(screen.getByPlaceholderText('e.g., Will team X win the championship?'), 'Test');
		await user.click(screen.getByRole('button', { name: 'Submit Suggestion' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Error', color: 'red' }),
			);
		});
	});

	it('shows error notification on network failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

		renderWithProviders(<SuggestionForm />);

		await user.type(screen.getByPlaceholderText('e.g., Will team X win the championship?'), 'Test');
		await user.click(screen.getByRole('button', { name: 'Submit Suggestion' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ message: 'Something went wrong' }),
			);
		});
	});

	it('clears form after successful submission', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ suggestion: { id: 1 } }),
		} as Response);

		renderWithProviders(<SuggestionForm />);
		const titleInput = screen.getByPlaceholderText('e.g., Will team X win the championship?');

		await user.type(titleInput, 'Test Suggestion');
		await user.click(screen.getByRole('button', { name: 'Submit Suggestion' }));

		await waitFor(() => {
			expect(titleInput).toHaveValue('');
		});
	});
});
