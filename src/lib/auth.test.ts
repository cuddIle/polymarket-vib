// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { hashPassword, signToken, verifyPassword, verifyToken } from './auth';

describe('hashPassword', () => {
	it('returns a hash string', async () => {
		const hash = await hashPassword('password123');
		expect(typeof hash).toBe('string');
		expect(hash).not.toBe('password123');
	});

	it('returns different hashes for the same password', async () => {
		const hash1 = await hashPassword('password123');
		const hash2 = await hashPassword('password123');
		expect(hash1).not.toBe(hash2);
	});

	it('returns a bcrypt hash format', async () => {
		const hash = await hashPassword('test');
		expect(hash).toMatch(/^\$2[aby]\$/);
	});
});

describe('verifyPassword', () => {
	it('returns true for correct password', async () => {
		const hash = await hashPassword('mypassword');
		const result = await verifyPassword('mypassword', hash);
		expect(result).toBe(true);
	});

	it('returns false for incorrect password', async () => {
		const hash = await hashPassword('mypassword');
		const result = await verifyPassword('wrongpassword', hash);
		expect(result).toBe(false);
	});

	it('returns false for empty password against valid hash', async () => {
		const hash = await hashPassword('mypassword');
		const result = await verifyPassword('', hash);
		expect(result).toBe(false);
	});
});

describe('signToken and verifyToken', () => {
	const payload = {
		userId: 1,
		username: 'testuser',
		isAdmin: false,
	};

	it('signs and verifies a token successfully', async () => {
		const token = await signToken(payload);
		expect(typeof token).toBe('string');
		expect(token.split('.')).toHaveLength(3);

		const verified = await verifyToken(token);
		expect(verified).not.toBeNull();
		expect(verified?.userId).toBe(1);
		expect(verified?.username).toBe('testuser');
		expect(verified?.isAdmin).toBe(false);
	});

	it('signs token with admin flag', async () => {
		const adminPayload = { userId: 2, username: 'admin', isAdmin: true };
		const token = await signToken(adminPayload);
		const verified = await verifyToken(token);
		expect(verified?.isAdmin).toBe(true);
	});

	it('returns null for invalid token', async () => {
		const result = await verifyToken('invalid.token.here');
		expect(result).toBeNull();
	});

	it('returns null for empty token', async () => {
		const result = await verifyToken('');
		expect(result).toBeNull();
	});

	it('returns null for tampered token', async () => {
		const token = await signToken(payload);
		const tampered = `${token}x`;
		const result = await verifyToken(tampered);
		expect(result).toBeNull();
	});
});
