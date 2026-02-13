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
import { GET, POST } from './route';

const mockedQuery = vi.mocked(query);
const mockedRequireAdmin = vi.mocked(requireAdmin);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(url: string, options?: RequestInit) {
	return new NextRequest(new URL(url, 'http://localhost'), options);
}

describe('GET /api/bets', () => {
	it('returns bets with default filters', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					title: 'Test Bet',
					description: 'Description',
					labels: ['crypto'],
					status: 'open',
					total_volume: '100',
					resolution_date: null,
					resolved_option_id: null,
					created_at: '2025-01-01',
					updated_at: '2025-01-01',
					options: [{ id: 1, title: 'Yes', currentOdds: 50, totalAmount: 50 }],
				},
			],
			rowCount: 1,
		} as any);
		mockedQuery.mockResolvedValueOnce({
			rows: [{ label: 'crypto' }],
			rowCount: 1,
		} as any);

		const request = createNextRequest('http://localhost/api/bets');
		const res = await GET(request);
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.bets).toHaveLength(1);
		expect(data.bets[0].title).toBe('Test Bet');
		expect(data.labels).toContain('crypto');
	});

	it('passes status filter to query', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets?status=closed');
		await GET(request);

		expect(mockedQuery).toHaveBeenCalledWith(
			expect.stringContaining('WHERE b.status = $1'),
			expect.arrayContaining(['closed']),
		);
	});

	it('passes label filter to query', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets?label=crypto');
		await GET(request);

		expect(mockedQuery).toHaveBeenCalledWith(
			expect.stringContaining('ANY(b.labels)'),
			expect.arrayContaining(['crypto']),
		);
	});

	it('parses options from string format', async () => {
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{
					id: 1,
					title: 'Test',
					description: '',
					labels: [],
					status: 'open',
					total_volume: '0',
					resolution_date: null,
					resolved_option_id: null,
					created_at: '2025-01-01',
					updated_at: '2025-01-01',
					options: JSON.stringify([{ id: 1, title: 'Yes', currentOdds: 50, totalAmount: 0 }]),
				},
			],
			rowCount: 1,
		} as any);
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets');
		const res = await GET(request);
		const data = await res.json();
		expect(data.bets[0].options).toHaveLength(1);
	});
});

describe('POST /api/bets', () => {
	it('returns 403 when not admin', async () => {
		mockedRequireAdmin.mockResolvedValueOnce(null);

		const request = createNextRequest('http://localhost/api/bets', {
			method: 'POST',
			body: JSON.stringify({ title: 'Test', options: ['Yes', 'No'] }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(403);
	});

	it('returns 400 for invalid body', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest('http://localhost/api/bets', {
			method: 'POST',
			body: JSON.stringify({}),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(400);
	});

	it('creates bet successfully when admin', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [{ id: 1, title: 'New Bet', description: '', labels: [], status: 'open' }],
			rowCount: 1,
		} as any); // INSERT bet
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any); // INSERT option 1
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any); // INSERT option 2
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{ id: 1, bet_id: 1, title: 'Yes', current_odds: 50, total_amount: 0 },
				{ id: 2, bet_id: 1, title: 'No', current_odds: 50, total_amount: 0 },
			],
			rowCount: 2,
		} as any); // SELECT options

		const request = createNextRequest('http://localhost/api/bets', {
			method: 'POST',
			body: JSON.stringify({ title: 'New Bet', options: ['Yes', 'No'] }),
			headers: { 'Content-Type': 'application/json' },
		});
		const res = await POST(request);
		expect(res.status).toBe(201);
		const data = await res.json();
		expect(data.bet).toBeDefined();
		expect(data.bet.options).toHaveLength(2);
	});
});
