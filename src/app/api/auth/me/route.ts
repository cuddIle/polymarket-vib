import { getSession } from '@/lib/auth';
import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
	const session = await getSession();
	if (!session) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const result = await query(
		'SELECT id, username, coins, is_admin, last_login_date, created_at FROM users WHERE id = $1',
		[session.userId],
	);

	if (result.rows.length === 0) {
		return NextResponse.json({ error: 'User not found' }, { status: 404 });
	}

	const user = result.rows[0];
	return NextResponse.json({
		user: {
			id: user.id,
			username: user.username,
			coins: Number.parseFloat(user.coins),
			isAdmin: user.is_admin,
			lastLoginDate: user.last_login_date,
			createdAt: user.created_at,
		},
	});
}
