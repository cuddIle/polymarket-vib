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
import { PUT } from './route';

const mockedQuery = vi.mocked(query);
const mockedRequireAdmin = vi.mocked(requireAdmin);

beforeEach(() => {
	vi.clearAllMocks();
});

function createNextRequest(body: unknown) {
	return new NextRequest(new URL('http://localhost/api/suggestions/1'), {
		method: 'PUT',
		body: JSON.stringify(body),
		headers: { 'Content-Type': 'application/json' },
	});
}

describe('PUT /api/suggestions/[id]', () => {
	it('returns 403 when not admin', async () => {
		mockedRequireAdmin.mockResolvedValueOnce(null);

		const request = createNextRequest({ status: 'approved' });
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(403);
	});

	it('returns 400 for non-numeric id', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest({ status: 'approved' });
		const res = await PUT(request, { params: Promise.resolve({ id: 'abc' }) });
		expect(res.status).toBe(400);
	});

	it('returns 400 for invalid status', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest({ status: 'invalid' });
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
		const data = await res.json();
		expect(data.error).toBe('Status must be "approved" or "rejected"');
	});

	it('returns 400 when status is missing', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });

		const request = createNextRequest({});
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(400);
	});

	it('returns 404 when suggestion not found', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({ rows: [], rowCount: 0 } as any);

		const request = createNextRequest({ status: 'approved' });
		const res = await PUT(request, { params: Promise.resolve({ id: '999' }) });
		expect(res.status).toBe(404);
	});

	it('approves suggestion successfully', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [{ id: 1, status: 'approved', admin_notes: 'Good idea!' }],
			rowCount: 1,
		} as any);

		const request = createNextRequest({ status: 'approved', adminNotes: 'Good idea!' });
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.suggestion.status).toBe('approved');
	});

	it('rejects suggestion successfully', async () => {
		mockedRequireAdmin.mockResolvedValueOnce({ userId: 1, username: 'admin', isAdmin: true });
		mockedQuery.mockResolvedValueOnce({
			rows: [{ id: 1, status: 'rejected', admin_notes: 'Not relevant' }],
			rowCount: 1,
		} as any);

		const request = createNextRequest({ status: 'rejected', adminNotes: 'Not relevant' });
		const res = await PUT(request, { params: Promise.resolve({ id: '1' }) });
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.suggestion.status).toBe('rejected');
	});
});
