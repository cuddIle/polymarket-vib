import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoginForm } from './LoginForm';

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

describe('LoginForm', () => {
	it('renders sign in form', () => {
		renderWithProviders(<LoginForm />);
		expect(screen.getByText('Sign in')).toBeInTheDocument();
		expect(screen.getByPlaceholderText('Enter your username')).toBeInTheDocument();
		expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Sign In' })).toBeInTheDocument();
	});

	it('renders link to register page', () => {
		renderWithProviders(<LoginForm />);
		expect(screen.getByText('Sign up')).toBeInTheDocument();
	});

	it('renders Polymarket title', () => {
		renderWithProviders(<LoginForm />);
		expect(screen.getByText('Polymarket')).toBeInTheDocument();
	});

	it('submits form and redirects on success', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ user: { id: 1 }, dailyBonusAwarded: false }),
		} as Response);

		renderWithProviders(<LoginForm />);

		await user.type(screen.getByPlaceholderText('Enter your username'), 'testuser');
		await user.type(screen.getByPlaceholderText('Enter your password'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		await waitFor(() => {
			expect(mockPush).toHaveBeenCalledWith('/');
		});
		expect(mockRefresh).toHaveBeenCalled();
	});

	it('shows error on failed login', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Invalid credentials' }),
		} as Response);

		renderWithProviders(<LoginForm />);

		await user.type(screen.getByPlaceholderText('Enter your username'), 'testuser');
		await user.type(screen.getByPlaceholderText('Enter your password'), 'wrong');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		await waitFor(() => {
			expect(screen.getByText('Invalid credentials')).toBeInTheDocument();
		});
	});

	it('shows daily bonus notification when awarded', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ user: { id: 1 }, dailyBonusAwarded: true }),
		} as Response);

		renderWithProviders(<LoginForm />);

		await user.type(screen.getByPlaceholderText('Enter your username'), 'testuser');
		await user.type(screen.getByPlaceholderText('Enter your password'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		await waitFor(() => {
			expect(mockNotificationsShow).toHaveBeenCalledWith(
				expect.objectContaining({ title: 'Daily Bonus!' }),
			);
		});
	});

	it('shows generic error on network failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

		renderWithProviders(<LoginForm />);

		await user.type(screen.getByPlaceholderText('Enter your username'), 'testuser');
		await user.type(screen.getByPlaceholderText('Enter your password'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign In' }));

		await waitFor(() => {
			expect(screen.getByText('Something went wrong')).toBeInTheDocument();
		});
	});
});
