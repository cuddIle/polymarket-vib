import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockClientQuery = vi.fn();
const mockClientRelease = vi.fn();

vi.mock('@/lib/db', () => ({
	query: vi.fn(),
	getClient: vi.fn(() =>
		Promise.resolve({
			query: mockClientQuery,
			release: mockClientRelease,
		}),
	),
}));

vi.mock('@/lib/middleware', () => ({
	verifyAuth: vi.fn(),
}));

vi.mock('@/lib/odds', () => ({
	calculatePayout: vi.fn(),
	recalculateOdds: vi.fn(),
}));

import { query } from '@/lib/db';
import { verifyAuth } from '@/lib/middleware';
import { calculatePayout, recalculateOdds } from '@/lib/odds';
import { POST } from './route';

const mockedQuery = vi.mocked(query);
const mockedVerifyAuth = vi.mocked(verifyAuth);
const mockedCalculatePayout = vi.mocked(calculatePayout);
const mockedRecalculateOdds = vi.mocked(recalculateOdds);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(body: unknown) {
	return new NextRequest(new URL('http://localhost/api/place-bet'), {
		method: 'POST',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

describe('POST /api/place-bet', () => {
	it('returns 401 when not authenticated', async () => {
		mockedVerifyAuth.mockResolvedValueOnce(null);

		const request = createNextRequest({ betId: 1, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(401);
	});

	it('returns 400 for invalid body', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });

		const request = createNextRequest({});
		const res = await POST(request);
		expect(res.status).toBe(400);
	});

	it('returns 400 when bet is not open', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'closed' }] }); // SELECT bet

		const request = createNextRequest({ betId: 1, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Bet is not available');
	});

	it('returns 400 when bet not found', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [] }); // SELECT bet

		const request = createNextRequest({ betId: 999, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(400);
	});

	it('returns 400 when user has insufficient balance', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] }) // SELECT bet
			.mockResolvedValueOnce({ rows: [{ coins: '10' }] }); // SELECT user coins

		const request = createNextRequest({ betId: 1, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Insufficient balance');
	});

	it('returns 400 for invalid option', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] }) // SELECT bet
			.mockResolvedValueOnce({ rows: [{ coins: '500' }] }) // SELECT user
			.mockResolvedValueOnce({ rows: [] }); // SELECT option (not found)

		const request = createNextRequest({ betId: 1, optionId: 999, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Invalid option');
	});

	it('places bet successfully', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockedCalculatePayout.mockReturnValueOnce(100);
		mockedRecalculateOdds.mockReturnValueOnce([
			{ id: 1, newOdds: 60 },
			{ id: 2, newOdds: 40 },
		]);

		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockResolvedValueOnce({ rows: [{ status: 'open' }] }) // SELECT bet
			.mockResolvedValueOnce({ rows: [{ coins: '500' }] }) // SELECT user
			.mockResolvedValueOnce({ rows: [{ id: 1, current_odds: '50', total_amount: '100' }] }) // SELECT option
			.mockResolvedValueOnce(undefined) // UPDATE users coins
			.mockResolvedValueOnce(undefined) // INSERT user_bets
			.mockResolvedValueOnce(undefined) // UPDATE bet_options amount
			.mockResolvedValueOnce(undefined) // UPDATE bets volume
			.mockResolvedValueOnce({
				rows: [
					{ id: 1, total_amount: '150' },
					{ id: 2, total_amount: '50' },
				],
			}) // SELECT all options
			.mockResolvedValueOnce(undefined) // UPDATE option 1 odds
			.mockResolvedValueOnce(undefined) // UPDATE option 2 odds
			.mockResolvedValueOnce(undefined) // INSERT history 1
			.mockResolvedValueOnce(undefined) // INSERT history 2
			.mockResolvedValueOnce(undefined); // COMMIT

		mockedQuery.mockResolvedValueOnce({ rows: [{ coins: '450' }], rowCount: 1 } as any); // SELECT updated user

		const request = createNextRequest({ betId: 1, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.success).toBe(true);
		expect(data.newBalance).toBe(450);
		expect(data.potentialPayout).toBe(100);
	});

	it('rolls back on error', async () => {
		mockedVerifyAuth.mockResolvedValueOnce({ userId: 1, username: 'test', isAdmin: false });
		mockClientQuery
			.mockResolvedValueOnce(undefined) // BEGIN
			.mockRejectedValueOnce(new Error('DB error')); // SELECT bet fails

		const request = createNextRequest({ betId: 1, optionId: 1, amount: 50 });
		const res = await POST(request);
		expect(res.status).toBe(500);
		expect(mockClientQuery).toHaveBeenCalledWith('ROLLBACK');
		expect(mockClientRelease).toHaveBeenCalled();
	});
});
