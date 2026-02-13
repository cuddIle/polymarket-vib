import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

vi.mock('@/lib/middleware', () => ({
	verifyAuth: vi.fn(),
}));

import { query } from '@/lib/db';
import { verifyAuth } from '@/lib/middleware';
import { GET, POST } from './route';

const mockedQuery = vi.mocked(query);
const mockedVerifyAuth = vi.mocked(verifyAuth);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(url: string, options?: RequestInit) {
	return new NextRequest(new URL(url, 'http://localhost'), options);
}

describe('GET /api/suggestions', () => {
	it('returns 401 when not authenticated', async () => {
		mockedVerifyAuth.mockResolvedValueOnce(null);

		const request = createNextRequest('http://localhost/api/suggestions');
		const res = await GET(request);
		expect(res.status).toBe(401);
	});

	it('returns all suggestions for admin', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					user_id: 2,
					username: 'user1',
					title: 'Suggestion 1',
					description: 'Desc',
					status: 'pending',
					admin_notes: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);

		const request = createNextRequest('http://localhost/api/suggestions');
		const res = await GET(request);
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.suggestions).toHaveLength(1);
		expect(data.suggestions[0].username).toBe('user1');
	});

	it('returns only own suggestions for non-admin', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 2, username: 'user1', isAdmin: false });
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					user_id: 2,
					title: 'My Suggestion',
					description: '',
					status: 'pending',
					admin_notes: null,
					created_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);

		const request = createNextRequest('http://localhost/api/suggestions');
		const res = await GET(request);
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.suggestions).toHaveLength(1);

		// Verify the query was called with user_id filter
		expect(mockedQuery).toHaveBeenCalledWith(expect.stringContaining('WHERE user_id = $1'), [2]);
	});
});

describe('POST /api/suggestions', () => {
	it('returns 401 when not authenticated', async () => {
		mockedVerifyAuth.mockResolvedValueOnce(null);

		const request = createNextRequest('http://localhost/api/suggestions', {
			method: 'POST',
			body: JSON.stringify({ title: 'Test' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(401);
	});

	it('returns 400 for invalid body', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });

		const request = createNextRequest('http://localhost/api/suggestions', {
			method: 'POST',
			body: JSON.stringify({}),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(400);
	});

	it('creates suggestion successfully', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockedQuery.mockResolvedValueOnce({
			rows: [{ id: 1, user_id: 1, title: 'New Suggestion', description: '', status: 'pending' }],
			rowCount: 1,
		} as any);

		const request = createNextRequest('http://localhost/api/suggestions', {
			method: 'POST',
			body: JSON.stringify({ title: 'New Suggestion', description: 'Details' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(201);
		const data = await res.json();
		expect(data.suggestion).toBeDefined();
	});
});
