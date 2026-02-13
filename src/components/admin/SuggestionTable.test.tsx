import { renderWithProviders } from '@/__tests__/test-utils';
import type { Suggestion } from '@/types/suggestion';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SuggestionTable } from './SuggestionTable';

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

const pendingSuggestion: Suggestion = {
	id: 1,
	userId: 2,
	username: 'user1',
	title: 'NBA Bets',
	description: 'Add NBA game bets',
	status: 'pending',
	adminNotes: null,
	createdAt: '2025-01-15',
};

const approvedSuggestion: Suggestion = {
	id: 2,
	userId: 3,
	username: 'user2',
	title: 'Crypto Markets',
	description: 'More crypto',
	status: 'approved',
	adminNotes: 'Done!',
	createdAt: '2025-01-10',
};

describe('SuggestionTable', () => {
	it('renders empty state when no suggestions', () => {
		renderWithProviders(<SuggestionTable suggestions={[]} />);
		expect(screen.getByText('No suggestions yet')).toBeInTheDocument();
	});

	it('renders table headers', () => {
		renderWithProviders(<SuggestionTable suggestions={[pendingSuggestion]} />);
		expect(screen.getByText('User')).toBeInTheDocument();
		expect(screen.getByText('Title')).toBeInTheDocument();
		expect(screen.getByText('Description')).toBeInTheDocument();
		expect(screen.getByText('Status')).toBeInTheDocument();
		expect(screen.getByText('Notes')).toBeInTheDocument();
		expect(screen.getByText('Actions')).toBeInTheDocument();
	});

	it('renders suggestion data', () => {
		renderWithProviders(<SuggestionTable suggestions={[pendingSuggestion]} />);
		expect(screen.getByText('user1')).toBeInTheDocument();
		expect(screen.getByText('NBA Bets')).toBeInTheDocument();
		expect(screen.getByText('Add NBA game bets')).toBeInTheDocument();
		expect(screen.getByText('pending')).toBeInTheDocument();
	});

	it('shows approve/reject buttons for pending suggestions', () => {
		renderWithProviders(<SuggestionTable suggestions={[pendingSuggestion]} />);
		expect(screen.getByRole('button', { name: 'Approve' })).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Reject' })).toBeInTheDocument();
	});

	it('does not show approve/reject buttons for non-pending suggestions', () => {
		renderWithProviders(<SuggestionTable suggestions={[approvedSuggestion]} />);
		expect(screen.queryByRole('button', { name: 'Approve' })).not.toBeInTheDocument();
		expect(screen.queryByRole('button', { name: 'Reject' })).not.toBeInTheDocument();
	});

	it('shows admin notes text for non-pending suggestions', () => {
		renderWithProviders(<SuggestionTable suggestions={[approvedSuggestion]} />);
		expect(screen.getByText('Done!')).toBeInTheDocument();
	});

	it('calls API when approving a suggestion', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ suggestion: { id: 1 } }),
		} as Response);

		renderWithProviders(<SuggestionTable suggestions={[pendingSuggestion]} />);
		await user.click(screen.getByRole('button', { name: 'Approve' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/suggestions/1',
				expect.objectContaining({
					method: 'PUT',
					body: expect.stringContaining('"approved"'),
				}),
			);
		});
	});

	it('calls API when rejecting a suggestion', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ suggestion: { id: 1 } }),
		} as Response);

		renderWithProviders(<SuggestionTable suggestions={[pendingSuggestion]} />);
		await user.click(screen.getByRole('button', { name: 'Reject' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith(
				'/api/suggestions/1',
				expect.objectContaining({
					method: 'PUT',
					body: expect.stringContaining('"rejected"'),
				}),
			);
		});
	});

	it('shows fallback for users without username', () => {
		const noUsernameSuggestion = { ...pendingSuggestion, username: undefined };
		renderWithProviders(<SuggestionTable suggestions={[noUsernameSuggestion]} />);
		expect(screen.getByText('User #2')).toBeInTheDocument();
	});
});
