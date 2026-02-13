import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
	hashPassword: vi.fn(),
	signToken: vi.fn(),
}));

import { hashPassword, signToken } from '@/lib/auth';
import { query } from '@/lib/db';
import { POST } from './route';

const mockedQuery = vi.mocked(query);
const mockedHashPassword = vi.mocked(hashPassword);
const mockedSignToken = vi.mocked(signToken);

function createRequest(body: unknown) {
	return new Request('http://localhost/api/auth/register', {
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe('POST /api/auth/register', () => {
	it('returns 400 for invalid body', async () => {
		const res = await POST(createRequest({}));
		expect(res.status).toBe(400);
	});

	it('returns 400 for short username', async () => {
		const res = await POST(createRequest({ username: 'ab', password: 'password123' }));
		expect(res.status).toBe(400);
	});

	it('returns 400 for short password', async () => {
		const res = await POST(createRequest({ username: 'testuser', password: '123' }));
		expect(res.status).toBe(400);
	});

	it('returns 409 when username is already taken', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [{ id: 1 }], rowCount: 1 } as any);

		const res = await POST(createRequest({ username: 'existing', password: 'password123' }));
		expect(res.status).toBe(409);
		const data = await res.json();
		expect(data.error).toBe('Username already taken');
	});

	it('returns 200 with user data on successful registration', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any); // username check
		mockedHashPassword.mockResolvedValueOnce('hashed-password');
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'newuser',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedSignToken.mockResolvedValueOnce('mock-token');

		const res = await POST(createRequest({ username: 'newuser', password: 'password123' }));
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.user.username).toBe('newuser');
		expect(data.user.coins).toBe(500);
		expect(data.dailyBonusAwarded).toBe(false);
	});

	it('lowercases username', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);
		mockedHashPassword.mockResolvedValueOnce('hashed-password');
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
		mockedSignToken.mockResolvedValueOnce('mock-token');

		await POST(createRequest({ username: 'TestUser', password: 'password123' }));

		// Check the username check query used lowercase
		expect(mockedQuery).toHaveBeenCalledWith('SELECT id FROM users WHERE username = $1', [
			'testuser',
		]);
	});

	it('sets auth cookie on success', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);
		mockedHashPassword.mockResolvedValueOnce('hashed-password');
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'newuser',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedSignToken.mockResolvedValueOnce('mock-token');

		const res = await POST(createRequest({ username: 'newuser', password: 'password123' }));
		const setCookie = res.headers.get('set-cookie');
		expect(setCookie).toContain('auth-token=mock-token');
	});
});
