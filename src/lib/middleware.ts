import type { NextRequest } from 'next/server';
import { type JWTPayload, verifyToken } from './auth';
import { AUTH_COOKIE_NAME } from './constants';

export async function verifyAuth(request: NextRequest): Promise<JWTPayload | null> {
	const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
	if (!token) return null;
	return verifyToken(token);
}

export async function requireAdmin(request: NextRequest): Promise<JWTPayload | null> {
	const payload = await verifyAuth(request);
	if (!payload?.isAdmin) return null;
	return payload;
}
