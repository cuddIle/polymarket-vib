import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

vi.mock('@/lib/middleware', () => ({
	requireAdmin: vi.fn(),
}));

import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/middleware';
import { GET, PUT } from './route';

const mockedQuery = vi.mocked(query);
const mockedRequireAdmin = vi.mocked(requireAdmin);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(url: string, options?: RequestInit) {
	return new NextRequest(new URL(url, 'http://localhost'), options);
}

describe('GET /api/bets/[id]', () => {
	it('returns 400 for non-numeric id', async () => {
		const request = createNextRequest('http://localhost/api/bets/abc');
		const res = await GET(request, { params: Promise.resolve({ id: 'abc' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Invalid bet ID');
	});

	it('returns 404 when bet not found', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets/999');
		const res = await GET(request, { params: Promise.resolve({ id: '999' }) });
		expect(res.status).toBe(404);
	});

	it('returns bet with options', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					title: 'Test Bet',
					description: 'A description',
					labels: ['crypto'],
					status: 'open',
					total_volume: '100',
					resolution_date: null,
					resolved_option_id: null,
					created_at: '2025-01-01',
					updated_at: '2025-01-01',
				},
			],
			rowCount: 1,
		} as any);
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{ id: 1, bet_id: 1, title: 'Yes', current_odds: '60', total_amount: '60' },
				{ id: 2, bet_id: 1, title: 'No', current_odds: '40', total_amount: '40' },
			],
			rowCount: 2,
		} as any);

		const request = createNextRequest('http://localhost/api/bets/1');
		const res = await GET(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.bet.title).toBe('Test Bet');
		expect(data.bet.options).toHaveLength(2);
		expect(data.bet.options[0].currentOdds).toBe(60);
		expect(data.bet.totalVolume).toBe(100);
	});
});

describe('PUT /api/bets/[id]', () => {
	it('returns 403 when not admin', async () => {
		mockedRequireAdmin.mockResolvedValueOnce(null);

		const request = createNextRequest('http://localhost/api/bets/1', {
			method: 'PUT',
			body: JSON.stringify({ title: 'Updated' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(403);
	});

	it('returns 400 for non-numeric id', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest('http://localhost/api/bets/abc', {
			method: 'PUT',
			body: JSON.stringify({ title: 'Updated' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await PUT(request, { params: Promise.resolve({ id: 'abc' }) });
		expect(res.status).toBe(400);
	});

	it('returns 400 when no fields to update', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest('http://localhost/api/bets/1', {
			method: 'PUT',
			body: JSON.stringify({}),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('No fields to update');
	});

	it('returns 404 when bet not found', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets/999', {
			method: 'PUT',
			body: JSON.stringify({ title: 'Updated' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await PUT(request, { params: Promise.resolve({ id: '999' }) });
		expect(res.status).toBe(404);
	});

	it('updates bet successfully', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [{ id: 1, title: 'Updated Bet', status: 'open' }],
			rowCount: 1,
		} as any);

		const request = createNextRequest('http://localhost/api/bets/1', {
			method: 'PUT',
			body: JSON.stringify({ title: 'Updated Bet' }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.bet.title).toBe('Updated Bet');
	});
});
