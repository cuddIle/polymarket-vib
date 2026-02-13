import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { RegisterForm } from './RegisterForm';

const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
}));

beforeEach(() => {
	vi.stubGlobal('fetch', vi.fn());
	vi.clearAllMocks();
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('RegisterForm', () => {
	it('renders registration form', () => {
		renderWithProviders(<RegisterForm />);
		expect(screen.getByText('Create account')).toBeInTheDocument();
		expect(screen.getByPlaceholderText('Choose a username')).toBeInTheDocument();
		expect(screen.getByPlaceholderText('Choose a password (min 6 chars)')).toBeInTheDocument();
		expect(screen.getByRole('button', { name: 'Sign Up' })).toBeInTheDocument();
	});

	it('renders link to login page', () => {
		renderWithProviders(<RegisterForm />);
		expect(screen.getByText('Sign in')).toBeInTheDocument();
	});

	it('renders Polymarket title', () => {
		renderWithProviders(<RegisterForm />);
		expect(screen.getByText('Polymarket')).toBeInTheDocument();
	});

	it('submits form and redirects on success', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ user: { id: 1 }, dailyBonusAwarded: false }),
		} as Response);

		renderWithProviders(<RegisterForm />);

		await user.type(screen.getByPlaceholderText('Choose a username'), 'newuser');
		await user.type(screen.getByPlaceholderText('Choose a password (min 6 chars)'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign Up' }));

		await waitFor(() => {
			expect(mockPush).toHaveBeenCalledWith('/');
		});
		expect(mockRefresh).toHaveBeenCalled();
	});

	it('shows error on failed registration', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Username already taken' }),
		} as Response);

		renderWithProviders(<RegisterForm />);

		await user.type(screen.getByPlaceholderText('Choose a username'), 'existing');
		await user.type(screen.getByPlaceholderText('Choose a password (min 6 chars)'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign Up' }));

		await waitFor(() => {
			expect(screen.getByText('Username already taken')).toBeInTheDocument();
		});
	});

	it('shows generic error on network failure', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

		renderWithProviders(<RegisterForm />);

		await user.type(screen.getByPlaceholderText('Choose a username'), 'newuser');
		await user.type(screen.getByPlaceholderText('Choose a password (min 6 chars)'), 'password123');
		await user.click(screen.getByRole('button', { name: 'Sign Up' }));

		await waitFor(() => {
			expect(screen.getByText('Something went wrong')).toBeInTheDocument();
		});
	});

	it('sends correct request body', async () => {
		const user = userEvent.setup();
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ user: { id: 1 }, dailyBonusAwarded: false }),
		} as Response);

		renderWithProviders(<RegisterForm />);

		await user.type(screen.getByPlaceholderText('Choose a username'), 'newuser');
		await user.type(screen.getByPlaceholderText('Choose a password (min 6 chars)'), 'pass123');
		await user.click(screen.getByRole('button', { name: 'Sign Up' }));

		await waitFor(() => {
			expect(fetch).toHaveBeenCalledWith('/api/auth/register', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ username: 'newuser', password: 'pass123' }),
			});
		});
	});
});
