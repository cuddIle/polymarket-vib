import { beforeEach, describe, expect, it, vi } from 'vitest';

// Mock the auth module
vi.mock('./auth', () => ({
	verifyToken: vi.fn(),
}));

import { verifyToken } from './auth';
import { requireAdmin, verifyAuth } from './middleware';

const mockedVerifyToken = vi.mocked(verifyToken);

function createMockRequest(token?: string) {
	return {
		cookies: {
			get: (name: string) => {
				if (name === 'auth-token' && token) {
					return { value: token };
				}
				return undefined;
			},
		},
	} as any;
}

beforeEach(() => {
	vi.clearAllMocks();
});

describe('verifyAuth', () => {
	it('returns null when no token is present', async () => {
		const request = createMockRequest();
		const result = await verifyAuth(request);
		expect(result).toBeNull();
		expect(mockedVerifyToken).not.toHaveBeenCalled();
	});

	it('returns payload when token is valid', async () => {
		const payload = { userId: 1, username: 'test', isAdmin: false };
		mockedVerifyToken.mockResolvedValue(payload);

		const request = createMockRequest('valid-token');
		const result = await verifyAuth(request);
		expect(result).toEqual(payload);
		expect(mockedVerifyToken).toHaveBeenCalledWith('valid-token');
	});

	it('returns null when token is invalid', async () => {
		mockedVerifyToken.mockResolvedValue(null);

		const request = createMockRequest('invalid-token');
		const result = await verifyAuth(request);
		expect(result).toBeNull();
	});
});

describe('requireAdmin', () => {
	it('returns null when no token is present', async () => {
		const request = createMockRequest();
		const result = await requireAdmin(request);
		expect(result).toBeNull();
	});

	it('returns null when user is not admin', async () => {
		mockedVerifyToken.mockResolvedValue({ userId: 1, username: 'test', isAdmin: false });

		const request = createMockRequest('valid-token');
		const result = await requireAdmin(request);
		expect(result).toBeNull();
	});

	it('returns payload when user is admin', async () => {
		const payload = { userId: 1, username: 'admin', isAdmin: true };
		mockedVerifyToken.mockResolvedValue(payload);

		const request = createMockRequest('valid-token');
		const result = await requireAdmin(request);
		expect(result).toEqual(payload);
	});

	it('returns null when token verification fails', async () => {
		mockedVerifyToken.mockResolvedValue(null);

		const request = createMockRequest('bad-token');
		const result = await requireAdmin(request);
		expect(result).toBeNull();
	});
});
