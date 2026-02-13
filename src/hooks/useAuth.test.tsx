import { act, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useAuth } from './useAuth';

beforeEach(() => {
	vi.stubGlobal('fetch', vi.fn());
});

afterEach(() => {
	vi.restoreAllMocks();
});

describe('useAuth', () => {
	it('starts with loading true and user null', () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({}),
		} as Response);

		const { result } = renderHook(() => useAuth());
		expect(result.current.loading).toBe(true);
		expect(result.current.user).toBeNull();
	});

	it('sets user after successful fetch', async () => {
		const mockUser = { id: 1, username: 'testuser', coins: 500, isAdmin: false };
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: true,
			json: async () => ({ user: mockUser }),
		} as Response);

		const { result } = renderHook(() => useAuth());

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
		});

		expect(result.current.user).toEqual(mockUser);
	});

	it('sets user null on failed fetch', async () => {
		vi.mocked(fetch).mockResolvedValueOnce({
			ok: false,
			json: async () => ({ error: 'Unauthorized' }),
		} as Response);

		const { result } = renderHook(() => useAuth());

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
		});

		expect(result.current.user).toBeNull();
	});

	it('sets user null on network error', async () => {
		vi.mocked(fetch).mockRejectedValueOnce(new Error('Network error'));

		const { result } = renderHook(() => useAuth());

		await waitFor(() => {
			expect(result.current.loading).toBe(false);
		});

		expect(result.current.user).toBeNull();
	});

	it('logout clears user and calls API', async () => {
		const mockUser = { id: 1, username: 'testuser', coins: 500, isAdmin: false };
		vi.mocked(fetch)
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ user: mockUser }),
			} as Response)
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ success: true }),
			} as Response);

		const { result } = renderHook(() => useAuth());

		await waitFor(() => {
			expect(result.current.user).toEqual(mockUser);
		});

		await act(async () => {
			await result.current.logout();
		});

		expect(result.current.user).toBeNull();
		expect(fetch).toHaveBeenCalledWith('/api/auth/logout', { method: 'POST' });
	});

	it('refetch function re-fetches user', async () => {
		const mockUser = { id: 1, username: 'testuser', coins: 500, isAdmin: false };
		vi.mocked(fetch)
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ user: mockUser }),
			} as Response)
			.mockResolvedValueOnce({
				ok: true,
				json: async () => ({ user: { ...mockUser, coins: 600 } }),
			} as Response);

		const { result } = renderHook(() => useAuth());

		await waitFor(() => {
			expect(result.current.user?.coins).toBe(500);
		});

		await act(async () => {
			await result.current.refetch();
		});

		expect(result.current.user?.coins).toBe(600);
	});
});
