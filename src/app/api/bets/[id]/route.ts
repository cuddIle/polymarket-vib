import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/middleware';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const betId = Number.parseInt(id);
	if (Number.isNaN(betId)) {
		return NextResponse.json({ error: 'Invalid bet ID' }, { status: 400 });
	}

	const betResult = await query('SELECT * FROM bets WHERE id = $1', [betId]);
	if (betResult.rows.length === 0) {
		return NextResponse.json({ error: 'Bet not found' }, { status: 404 });
	}

	const bet = betResult.rows[0];
	const optionsResult = await query(
		'SELECT id, bet_id, title, current_odds, total_amount FROM bet_options WHERE bet_id = $1 ORDER BY current_odds DESC',
		[betId],
	);

	return NextResponse.json({
		bet: {
			id: bet.id,
			title: bet.title,
			description: bet.description,
			labels: bet.labels,
			status: bet.status,
			totalVolume: Number.parseFloat(bet.total_volume),
			resolutionDate: bet.resolution_date,
			resolvedOptionId: bet.resolved_option_id,
			createdAt: bet.created_at,
			updatedAt: bet.updated_at,
			options: optionsResult.rows.map((o) => ({
				id: o.id,
				betId: o.bet_id,
				title: o.title,
				currentOdds: Number.parseFloat(o.current_odds),
				totalAmount: Number.parseFloat(o.total_amount),
			})),
		},
	});
}

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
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
	const { title, description, labels, resolutionDate, status } = body;

	const updates: string[] = [];
	const values: unknown[] = [];
	let paramIndex = 1;

	if (title !== undefined) {
		updates.push(`title = $${paramIndex++}`);
		values.push(title.trim());
	}
	if (description !== undefined) {
		updates.push(`description = $${paramIndex++}`);
		values.push(description.trim());
	}
	if (labels !== undefined) {
		updates.push(`labels = $${paramIndex++}`);
		values.push(labels);
	}
	if (resolutionDate !== undefined) {
		updates.push(`resolution_date = $${paramIndex++}`);
		values.push(resolutionDate);
	}
	if (status !== undefined) {
		updates.push(`status = $${paramIndex++}`);
		values.push(status);
	}

	if (updates.length === 0) {
		return NextResponse.json({ error: 'No fields to update' }, { status: 400 });
	}

	updates.push('updated_at = NOW()');
	values.push(betId);

	const result = await query(
		`UPDATE bets SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
		values,
	);

	if (result.rows.length === 0) {
		return NextResponse.json({ error: 'Bet not found' }, { status: 404 });
	}

	return NextResponse.json({ bet: result.rows[0] });
}
