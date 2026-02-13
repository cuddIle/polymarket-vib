import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/auth', () => ({
	getSession: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { GET } from './route';

const mockedGetSession = vi.mocked(getSession);
const mockedQuery = vi.mocked(query);

beforeEach(() => {
	vi.clearAllMocks();
});

describe('GET /api/auth/me', () => {
	it('returns 401 when not authenticated', async () => {
		mockedGetSession.mockResolvedValueOnce(null);

		const res = await GET();
		expect(res.status).toBe(401);
		const data = await res.json();
		expect(data.error).toBe('Unauthorized');
	});

	it('returns 404 when user not found in DB', async () => {
		mockedGetSession.mockResolvedValueOnce({ userId: 999, username: 'ghost', isAdmin: false });
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const res = await GET();
		expect(res.status).toBe(404);
		const data = await res.json();
		expect(data.error).toBe('User not found');
	});

	it('returns user data when authenticated', async () => {
		mockedGetSession.mockResolvedValueOnce({ userId: 1, username: 'testuser', isAdmin: false });
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'testuser',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);

		const res = await GET();
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.user.id).toBe(1);
		expect(data.user.username).toBe('testuser');
		expect(data.user.coins).toBe(500);
		expect(data.user.isAdmin).toBe(false);
	});

	it('returns admin user data', async () => {
		mockedGetSession.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'admin',
					coins: '1000',
					is_admin: true,
					last_login_date: '2025-01-01',
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);

		const res = await GET();
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.user.isAdmin).toBe(true);
	});
});
