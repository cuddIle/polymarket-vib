import { signToken, verifyPassword } from '@/lib/auth';
import { AUTH_COOKIE_NAME, DAILY_BONUS } from '@/lib/constants';
import { query } from '@/lib/db';
import { validateLogin } from '@/lib/validators';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
	const body = await request.json();
	const validation = validateLogin(body);
	if (!validation.valid) {
		return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
	}

	const { username, password } = body;
	const result = await query(
		'SELECT id, username, password_hash, coins, is_admin, last_login_date, created_at FROM users WHERE username = $1',
		[username.trim().toLowerCase()],
	);

	if (result.rows.length === 0) {
		return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
	}

	const user = result.rows[0];
	const valid = await verifyPassword(password, user.password_hash);
	if (!valid) {
		return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
	}

	const today = new Date().toISOString().split('T')[0];
	let dailyBonusAwarded = false;
	let coins = Number.parseFloat(user.coins);

	if (
		user.last_login_date?.toISOString?.().split('T')[0] !== today &&
		user.last_login_date !== today
	) {
		await query('UPDATE users SET coins = coins + $1, last_login_date = $2 WHERE id = $3', [
			DAILY_BONUS,
			today,
			user.id,
		]);
		dailyBonusAwarded = true;
		coins += DAILY_BONUS;
	}

	const token = await signToken({
		userId: user.id,
		username: user.username,
		isAdmin: user.is_admin,
	});

	const response = NextResponse.json({
		user: {
			id: user.id,
			username: user.username,
			coins,
			isAdmin: user.is_admin,
			lastLoginDate: today,
			createdAt: user.created_at,
		},
		dailyBonusAwarded,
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
