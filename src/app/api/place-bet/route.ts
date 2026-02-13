import { getClient, query } from '@/lib/db';
import { verifyAuth } from '@/lib/middleware';
import { calculatePayout, recalculateOdds } from '@/lib/odds';
import { validatePlaceBet } from '@/lib/validators';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function POST(request: NextRequest) {
	const auth = await verifyAuth(request);
	if (!auth) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const body = await request.json();
	const validation = validatePlaceBet(body);
	if (!validation.valid) {
		return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
	}

	const { betId, optionId, amount } = body;
	const client = await getClient();

	try {
		await client.query('BEGIN');

		const betResult = await client.query('SELECT status FROM bets WHERE id = $1 FOR UPDATE', [
			betId,
		]);
		if (betResult.rows.length === 0 || betResult.rows[0].status !== 'open') {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Bet is not available' }, { status: 400 });
		}

		const userResult = await client.query('SELECT coins FROM users WHERE id = $1 FOR UPDATE', [
			auth.userId,
		]);
		const userCoins = Number.parseFloat(userResult.rows[0].coins);
		if (userCoins < amount) {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 });
		}

		const optionResult = await client.query(
			'SELECT id, current_odds, total_amount FROM bet_options WHERE id = $1 AND bet_id = $2',
			[optionId, betId],
		);
		if (optionResult.rows.length === 0) {
			await client.query('ROLLBACK');
			return NextResponse.json({ error: 'Invalid option' }, { status: 400 });
		}

		const currentOdds = Number.parseFloat(optionResult.rows[0].current_odds);
		const potentialPayout = calculatePayout(amount, currentOdds);

		await client.query('UPDATE users SET coins = coins - $1 WHERE id = $2', [amount, auth.userId]);

		await client.query(
			'INSERT INTO user_bets (user_id, bet_id, option_id, amount, odds_at_time, potential_payout) VALUES ($1, $2, $3, $4, $5, $6)',
			[auth.userId, betId, optionId, amount, currentOdds, potentialPayout],
		);

		await client.query('UPDATE bet_options SET total_amount = total_amount + $1 WHERE id = $2', [
			amount,
			optionId,
		]);

		await client.query('UPDATE bets SET total_volume = total_volume + $1 WHERE id = $2', [
			amount,
			betId,
		]);

		const allOptions = await client.query(
			'SELECT id, total_amount FROM bet_options WHERE bet_id = $1',
			[betId],
		);
		const newOdds = recalculateOdds(
			allOptions.rows.map((o) => ({
				id: o.id,
				totalAmount: Number.parseFloat(o.total_amount),
			})),
		);

		for (const { id, newOdds: odds } of newOdds) {
			await client.query('UPDATE bet_options SET current_odds = $1 WHERE id = $2', [odds, id]);
		}

		for (const option of allOptions.rows) {
			const updatedOdds = newOdds.find((o) => o.id === option.id);
			await client.query(
				'INSERT INTO bet_history (bet_id, option_id, odds, total_volume) VALUES ($1, $2, $3, $4)',
				[
					betId,
					option.id,
					updatedOdds?.newOdds ?? Number.parseFloat(option.current_odds),
					Number.parseFloat(option.total_amount),
				],
			);
		}

		await client.query('COMMIT');

		const updatedUser = await query('SELECT coins FROM users WHERE id = $1', [auth.userId]);

		return NextResponse.json({
			success: true,
			newBalance: Number.parseFloat(updatedUser.rows[0].coins),
			potentialPayout,
		});
	} catch (error) {
		await client.query('ROLLBACK');
		console.error('Place bet error:', error);
		return NextResponse.json({ error: 'Failed to place bet' }, { status: 500 });
	} finally {
		client.release();
	}
}
