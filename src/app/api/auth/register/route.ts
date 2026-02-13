import { hashPassword, signToken } from '@/lib/auth';
import { AUTH_COOKIE_NAME, INITIAL_COINS } from '@/lib/constants';
import { query } from '@/lib/db';
import { validateRegister } from '@/lib/validators';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
	const body = await request.json();
	const validation = validateRegister(body);
	if (!validation.valid) {
		return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
	}

	const { username, password } = body;
	const trimmedUsername = username.trim().toLowerCase();

	const existing = await query('SELECT id FROM users WHERE username = $1', [trimmedUsername]);
	if (existing.rows.length > 0) {
		return NextResponse.json({ error: 'Username already taken' }, { status: 409 });
	}

	const passwordHash = await hashPassword(password);
	const result = await query(
		'INSERT INTO users (username, password_hash, coins) VALUES ($1, $2, $3) RETURNING id, username, coins, is_admin, last_login_date, created_at',
		[trimmedUsername, passwordHash, INITIAL_COINS],
	);

	const user = result.rows[0];
	const token = await signToken({
		userId: user.id,
		username: user.username,
		isAdmin: user.is_admin,
	});

	const response = NextResponse.json({
		user: {
			id: user.id,
			username: user.username,
			coins: Number.parseFloat(user.coins),
			isAdmin: user.is_admin,
			lastLoginDate: user.last_login_date,
			createdAt: user.created_at,
		},
		dailyBonusAwarded: false,
	});

	response.cookies.set(AUTH_COOKIE_NAME, token, {
		httpOnly: true,
		secure: process.env.NODE_ENV === 'production',
		sameSite: 'strict',
		path: '/',
		maxAge: 60 * 60 * 24,
	});

	return response;
}
