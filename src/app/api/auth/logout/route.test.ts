import { describe, expect, it } from 'vitest';
import { POST } from './route';

describe('POST /api/auth/logout', () => {
	it('returns success response', async () => {
		const res = await POST();
		expect(res.status).toBe(200);
		const data = await res.json();
		expect(data.success).toBe(true);
	});

	it('clears the auth cookie', async () => {
		const res = await POST();
		const setCookie = res.headers.get('set-cookie');
		expect(setCookie).toContain('auth-token=');
		expect(setCookie).toContain('Max-Age=0');
	});
});
