import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockClientQuery = vi.fn();
const mockClientRelease = vi.fn();

vi.mock('@/lib/db', () => ({
	getClient: vi.fn(() =>
		Promise.resolve({
			query: mockClientQuery,
			release: mockClientRelease,
		}),
	),
}));

vi.mock('@/lib/middleware', () => ({
	requireAdmin: vi.fn(),
}));

import { requireAdmin } from '@/lib/middleware';
import { POST } from './route';

const mockedRequireAdmin = vi.mocked(requireAdmin);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(url: string, body: unknown) {
	return new NextRequest(new URL(url, 'http://localhost'), {
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

describe('POST /api/bets/[id]/resolve', () => {
	it('returns 403 when not admin', async () => {
		mockedRequireAdmin.mockResolvedValueOnce(null);

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(403);
	});

	it('returns 400 for non-numeric bet id', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest('http://localhost/api/bets/abc/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: 'abc' }) });
		expect(res.status).toBe(400);
	});

	it('returns 400 when winningOptionId is missing', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Valid winning option ID is required');
	});

	it('returns 404 when bet not found', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [] }); // SELECT bet

		const request = createNextRequest('http://localhost/api/bets/999/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '999' }) });
		expect(res.status).toBe(404);
	});

	it('returns 400 when bet is not open', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'resolved' }] }); // SELECT bet

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Bet is not open');
	});

	it('returns 400 when option does not belong to bet', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] }) // SELECT bet
			.mockResolvedValueOnce({ rows: [] }); // SELECT option

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 99,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Option does not belong to this bet');
	});

	it('resolves bet successfully', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] }) // SELECT bet
			.mockResolvedValueOnce({ rows: [{ id: 1 }] }) // SELECT option
			.mockResolvedValueOnce(undefined) // UPDATE bets
			.mockResolvedValueOnce(undefined) // UPDATE user_bets won
			.mockResolvedValueOnce(undefined) // UPDATE user_bets lost
			.mockResolvedValueOnce(undefined) // UPDATE users coins
			.mockResolvedValueOnce(undefined); // COMMIT

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.success).toBe(true);
	});

	it('releases client in finally block', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] })
			.mockResolvedValueOnce({ rows: [{ id: 1 }] })
			.mockResolvedValueOnce(undefined)
			.mockResolvedValueOnce(undefined)
			.mockResolvedValueOnce(undefined)
			.mockResolvedValueOnce(undefined)
			.mockResolvedValueOnce(undefined); // COMMIT

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 1,
		});
		await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(mockClientRelease).toHaveBeenCalled();
	});

	it('rolls back on error and returns 500', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] })
			.mockResolvedValueOnce({ rows: [{ id: 1 }] })
			.mockRejectedValueOnce(new Error('DB error')); // UPDATE fails

		const request = createNextRequest('http://localhost/api/bets/1/resolve', {
			winningOptionId: 1,
		});
		const res = await POST(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(500);
		expect(mockClientQuery).toHaveBeenCalledWith('ROLLBACK');
	});
});
