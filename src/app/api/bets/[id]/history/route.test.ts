import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
}));

import { query } from '@/lib/db';
import { GET } from './route';

const mockedQuery = vi.mocked(query);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(url: string) {
	return new NextRequest(new URL(url, 'http://localhost'));
}

describe('GET /api/bets/[id]/history', () => {
	it('returns 400 for non-numeric id', async () => {
		const request = createNextRequest('http://localhost/api/bets/abc/history');
		const res = await GET(request, { params: Promise.resolve({ id: 'abc' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Invalid bet ID');
	});

	it('returns empty history when no records exist', async () => {
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest('http://localhost/api/bets/1/history');
		const res = await GET(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.history).toEqual([]);
	});

	it('returns formatted chart data', async () => {
		const timestamp = new Date('2025-01-01T12:00:00Z');
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{ recorded_at: timestamp, odds: '60', total_volume: '60', option_title: 'Yes' },
				{ recorded_at: timestamp, odds: '40', total_volume: '40', option_title: 'No' },
			],
			rowCount: 2,
		} as any);

		const request = createNextRequest('http://localhost/api/bets/1/history');
		const res = await GET(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.history).toHaveLength(1);
		expect(data.history[0].timestamp).toBe(timestamp.toISOString());
		expect(data.history[0].Yes).toBe(60);
		expect(data.history[0].No).toBe(40);
	});

	it('groups data by timestamp', async () => {
		const ts1 = new Date('2025-01-01T12:00:00Z');
		const ts2 = new Date('2025-01-02T12:00:00Z');
		mockedQuery.mockResolvedValueOnce({
			rows: [
				{ recorded_at: ts1, odds: '50', total_volume: '50', option_title: 'Yes' },
				{ recorded_at: ts1, odds: '50', total_volume: '50', option_title: 'No' },
				{ recorded_at: ts2, odds: '70', total_volume: '70', option_title: 'Yes' },
				{ recorded_at: ts2, odds: '30', total_volume: '30', option_title: 'No' },
			],
			rowCount: 4,
		} as any);

		const request = createNextRequest('http://localhost/api/bets/1/history');
		const res = await GET(request, { params: Promise.resolve({ id: '1' }) });
		const data = await res.json();
		expect(data.history).toHaveLength(2);
	});
});
