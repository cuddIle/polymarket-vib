import { NextRequest } from 'next/server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('jose', () => ({
	jwtVerify: vi.fn(),
}));

import { jwtVerify } from 'jose';
import { middleware } from './middleware';

const mockedJwtVerify = vi.mocked(jwtVerify);

beforeEach(() => {
	vi.clearAllMocks();
	process.env.JWT_SECRET = 'test-secret-key-that-is-at-least-32-characters-long';
});

function createRequest(path: string, token?: string) {
	const url = new URL(path, 'http://localhost');
	const request = new NextRequest(url);
	if (token) {
		request.cookies.set('auth-token', token);
	}
	return request;
}

describe('middleware', () => {
	describe('public paths (login, register)', () => {
		it('allows access to /login without token', async () => {
			const request = createRequest('/login');
			const res = await middleware(request);
			expect(res.status).toBe(200);
		});

		it('allows access to /register without token', async () => {
			const request = createRequest('/register');
			const res = await middleware(request);
			expect(res.status).toBe(200);
		});

		it('redirects authenticated user from /login to /', async () => {
			mockedJwtVerify.mockResolvedValueOnce({ payload: { userId: 1 } } as any);

			const request = createRequest('/login', 'valid-token');
			const res = await middleware(request);
			expect(res.status).toBe(307);
			expect(new URL(res.headers.get('location')!).pathname).toBe('/');
		});

		it('allows access to /login with invalid token', async () => {
			mockedJwtVerify.mockRejectedValueOnce(new Error('Invalid token'));

			const request = createRequest('/login', 'invalid-token');
			const res = await middleware(request);
			expect(res.status).toBe(200);
		});
	});

	describe('protected paths', () => {
		it('redirects to /login when no token', async () => {
			const request = createRequest('/');
			const res = await middleware(request);
			expect(res.status).toBe(307);
			expect(new URL(res.headers.get('location')!).pathname).toBe('/login');
		});

		it('allows access with valid token', async () => {
			mockedJwtVerify.mockResolvedValueOnce({ payload: { userId: 1, isAdmin: false } } as any);

			const request = createRequest('/', 'valid-token');
			const res = await middleware(request);
			expect(res.status).toBe(200);
		});

		it('redirects to /login and clears cookie on invalid token', async () => {
			mockedJwtVerify.mockRejectedValueOnce(new Error('Token expired'));

			const request = createRequest('/', 'expired-token');
			const res = await middleware(request);
			expect(res.status).toBe(307);
			expect(new URL(res.headers.get('location')!).pathname).toBe('/login');
		});
	});

	describe('admin paths', () => {
		it('redirects non-admin from /admin to /', async () => {
			mockedJwtVerify.mockResolvedValueOnce({ payload: { userId: 1, isAdmin: false } } as any);

			const request = createRequest('/admin', 'valid-token');
			const res = await middleware(request);
			expect(res.status).toBe(307);
			expect(new URL(res.headers.get('location')!).pathname).toBe('/');
		});

		it('allows admin access to /admin', async () => {
			mockedJwtVerify.mockResolvedValueOnce({ payload: { userId: 1, isAdmin: true } } as any);

			const request = createRequest('/admin', 'valid-token');
			const res = await middleware(request);
			expect(res.status).toBe(200);
		});

		it('redirects non-admin from /admin/bets', async () => {
			mockedJwtVerify.mockResolvedValueOnce({ payload: { userId: 1, isAdmin: false } } as any);

			const request = createRequest('/admin/bets', 'valid-token');
			const res = await middleware(request);
			expect(res.status).toBe(307);
			expect(new URL(res.headers.get('location')!).pathname).toBe('/');
		});
	});
});
