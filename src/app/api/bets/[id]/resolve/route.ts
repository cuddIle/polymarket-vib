import { getClient } from '@/lib/db';
import { requireAdmin } from '@/lib/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const admin = await requireAdmin(request);
	if (!admin) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}

	const { id } = await params;
	const betId = Number.parseInt(id);
	if (Number.isNaN(betId)) {
		return NextResponse.json({ error: 'Invalid bet ID' }, { status: 400 });
	}

	const body = await request.json();
	const { winningOptionId } = body;
	if (!winningOptionId || typeof winningOptionId !== 'number') {
		return NextResponse.json({ error: 'Valid winning option ID is required' }, { status: 400 });
	}

	const client = await getClient();
	try {
		await client.query('BEGIN');

		const betResult = await client.query('SELECT status FROM bets WHERE id = $1 FOR UPDATE', [
			betId,
		]);
		if (betResult.rows.length === 0) {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Bet not found' }, { status: 404 });
		}
		if (betResult.rows[0].status !== 'open') {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Bet is not open' }, { status: 400 });
		}

		const optionCheck = await client.query(
			'SELECT id FROM bet_options WHERE id = $1 AND bet_id = $2',
			[winningOptionId, betId],
		);
		if (optionCheck.rows.length === 0) {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Option does not belong to this bet' }, { status: 400 });
		}

		await client.query(
			'UPDATE bets SET status = $1, resolved_option_id = $2, updated_at = NOW() WHERE id = $3',
			['resolved', winningOptionId, betId],
		);

		await client.query("UPDATE user_bets SET status = 'won' WHERE bet_id = $1 AND option_id = $2", [
			betId,
			winningOptionId,
		]);

		await client.query(
			"UPDATE user_bets SET status = 'lost' WHERE bet_id = $1 AND option_id != $2",
			[betId, winningOptionId],
		);

		await client.query(
			`UPDATE users SET coins = coins + ub.potential_payout
			 FROM user_bets ub
			 WHERE users.id = ub.user_id
			   AND ub.bet_id = $1
			   AND ub.option_id = $2`,
			[betId, winningOptionId],
		);

		await client.query('COMMIT');
		return NextResponse.json({ success: true });
	} catch (error) {
		await client.query('ROLLBACK');
		console.error('Resolve bet error:', error);
		return NextResponse.json({ error: 'Failed to resolve bet' }, { status: 500 });
	} finally {
		client.release();
	}
}
