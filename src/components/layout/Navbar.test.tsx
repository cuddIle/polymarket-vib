import { renderWithProviders } from '@/__tests__/test-utils';
import { screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Navbar } from './Navbar';

const mockPush = vi.fn();
const mockRefresh = vi.fn();
let mockPathname = '/';

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush, refresh: mockRefresh }),
	usePathname: () => mockPathname,
}));

vi.mock('next/link', () => ({
	default: ({ children, href, ...rest }: any) => (
		<a href={href} {...rest}>
			{children}
		</a>
	),
}));

// Mock fetch for useAuth
beforeEach(() => {
	vi.stubGlobal('fetch', vi.fn());
	vi.clearAllMocks();
	mockPathname = '/';
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('Navbar', () => {
	it('returns null on /login page', () => {
		mockPathname = '/login';
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		renderWithProviders(<Navbar />);
		expect(screen.queryByText('Polymarket')).not.toBeInTheDocument();
		expect(screen.queryByText('Markets')).not.toBeInTheDocument();
	});

	it('returns null on /register page', () => {
		mockPathname = '/register';
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		renderWithProviders(<Navbar />);
		expect(screen.queryByText('Polymarket')).not.toBeInTheDocument();
		expect(screen.queryByText('Markets')).not.toBeInTheDocument();
	});

	it('shows Polymarket brand link', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('Polymarket')).toBeInTheDocument();
		});
	});

	it('shows Markets and Suggestions nav links', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('Markets')).toBeInTheDocument();
			expect(screen.getByText('Suggestions')).toBeInTheDocument();
		});
	});

	it('shows sign in/up buttons when not authenticated', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('Sign In')).toBeInTheDocument();
			expect(screen.getByText('Sign Up')).toBeInTheDocument();
		});
	});

	it('shows username and coins when authenticated', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				user: { id: 1, username: 'testuser', coins: 500, isAdmin: false },
			}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('testuser')).toBeInTheDocument();
			expect(screen.getByText('500')).toBeInTheDocument();
		});
	});

	it('shows Admin link for admin users', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				user: { id: 1, username: 'admin', coins: 1000, isAdmin: true },
			}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('Admin')).toBeInTheDocument();
		});
	});

	it('hides Admin link for non-admin users', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({
				user: { id: 1, username: 'testuser', coins: 500, isAdmin: false },
			}),
		} as Response);

		renderWithProviders(<Navbar />);

		await waitFor(() => {
			expect(screen.getByText('testuser')).toBeInTheDocument();
		});
		expect(screen.queryByText('Admin')).not.toBeInTheDocument();
	});
});
