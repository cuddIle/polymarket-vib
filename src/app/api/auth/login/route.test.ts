import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
	verifyPassword: vi.fn(),
	signToken: vi.fn(),
}));

import { signToken, verifyPassword } from '@/lib/auth';
import { query } from '@/lib/db';
import { POST } from './route';

const mockedQuery = vi.mocked(query);
const mockedVerifyPassword = vi.mocked(verifyPassword);
const mockedSignToken = vi.mocked(signToken);

function createRequest(body: unknown) {
	return new Request('http://localhost/api/auth/login', {
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe('POST /api/auth/login', () => {
	it('returns 400 for invalid body', async () => {
		const res = await POST(createRequest({}));
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBeDefined();
	});

	it('returns 400 when username is missing', async () => {
		const res = await POST(createRequest({ password: 'password123' }));
		expect(res.status).toBe(400);
	});

	it('returns 401 when user does not exist', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const res = await POST(createRequest({ username: 'nonexistent', password: 'password123' }));
		expect(res.status).toBe(401);
		const data = await res.json();
		expect(data.error).toBe('Invalid credentials');
	});

	it('returns 401 when password is wrong', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'testuser',
					password_hash: 'hash',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedVerifyPassword.mockResolvedValueOnce(false);

		const res = await POST(createRequest({ username: 'testuser', password: 'wrong' }));
		expect(res.status).toBe(401);
		const data = await res.json();
		expect(data.error).toBe('Invalid credentials');
	});

	it('returns 200 with user data on success', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'testuser',
					password_hash: 'hash',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedVerifyPassword.mockResolvedValueOnce(true);
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any); // daily bonus update
		mockedSignToken.mockResolvedValueOnce('mock-token');

		const res = await POST(createRequest({ username: 'testuser', password: 'password123' }));
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.user.username).toBe('testuser');
		expect(data.user.coins).toBe(510); // 500 + daily bonus
		expect(data.dailyBonusAwarded).toBe(true);
	});

	it('does not award daily bonus if already logged in today', async () => {
		const today = new Date().toISOString().split('T')[0];
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'testuser',
					password_hash: 'hash',
					coins: '500',
					is_admin: false,
					last_login_date: today,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedVerifyPassword.mockResolvedValueOnce(true);
		mockedSignToken.mockResolvedValueOnce('mock-token');

		const res = await POST(createRequest({ username: 'testuser', password: 'password123' }));
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.user.coins).toBe(500);
		expect(data.dailyBonusAwarded).toBe(false);
	});

	it('sets auth cookie on success', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					username: 'testuser',
					password_hash: 'hash',
					coins: '500',
					is_admin: false,
					last_login_date: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedVerifyPassword.mockResolvedValueOnce(true);
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);
		mockedSignToken.mockResolvedValueOnce('mock-token');

		const res = await POST(createRequest({ username: 'testuser', password: 'password123' }));
		const setCookie = res.headers.get('set-cookie');
		expect(setCookie).toContain('auth-token=mock-token');
	});
});
