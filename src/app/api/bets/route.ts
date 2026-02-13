import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/middleware';
import { validateCreateBet } from '@/lib/validators';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
	const searchParams = request.nextUrl.searchParams;
	const label = searchParams.get('label');
	const status = searchParams.get('status') || 'open';
	const page = Number.parseInt(searchParams.get('page') || '1');
	const limit = Number.parseInt(searchParams.get('limit') || '20');
	const offset = (page - 1) * limit;

	let queryText = `
		SELECT b.*,
			COALESCE(json_agg(
				json_build_object(
					'id', bo.id,
					'title', bo.title,
					'currentOdds', bo.current_odds,
					'totalAmount', bo.total_amount
				) ORDER BY bo.current_odds DESC
			) FILTER (WHERE bo.id IS NOT NULL), '[]') AS options
		FROM bets b
		LEFT JOIN bet_options bo ON bo.bet_id = b.id
		WHERE b.status = $1
	`;
	const params: unknown[] = [status];
	let paramIndex = 2;

	if (label) {
		queryText += ` AND $${paramIndex} = ANY(b.labels)`;
		params.push(label);
		paramIndex++;
	}

	queryText += ` GROUP BY b.id ORDER BY b.created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
	params.push(limit, offset);

	const result = await query(queryText, params);

	const labelsResult = await query(
		"SELECT DISTINCT unnest(labels) AS label FROM bets WHERE status = 'open' ORDER BY label",
	);

	return NextResponse.json({
		bets: result.rows.map((row) => ({
			id: row.id,
			title: row.title,
			description: row.description,
			labels: row.labels,
			status: row.status,
			totalVolume: Number.parseFloat(row.total_volume),
			resolutionDate: row.resolution_date,
			resolvedOptionId: row.resolved_option_id,
			createdAt: row.created_at,
			updatedAt: row.updated_at,
			options: typeof row.options === 'string' ? JSON.parse(row.options) : row.options,
		})),
		labels: labelsResult.rows.map((r) => r.label),
	});
}

export async function POST(request: NextRequest) {
	const admin = await requireAdmin(request);
	if (!admin) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}

	const body = await request.json();
	const validation = validateCreateBet(body);
	if (!validation.valid) {
		return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
	}

	const { title, description, labels, options, resolutionDate, suggestionId } = body;

	const trimmedOptions = options.map((o: string) => o.trim()).filter(Boolean);
	const uniqueCheck = new Set(trimmedOptions.map((o: string) => o.toLowerCase()));
	if (uniqueCheck.size !== trimmedOptions.length) {
		return NextResponse.json({ error: 'Each option must be unique' }, { status: 400 });
	}

	const equalOdds = Math.round((100 / trimmedOptions.length) * 100) / 100;

	const betResult = await query(
		'INSERT INTO bets (title, description, labels, resolution_date) VALUES ($1, $2, $3, $4) RETURNING *',
		[title.trim(), description?.trim() || '', labels || [], resolutionDate || null],
	);

	const bet = betResult.rows[0];

	for (const optionTitle of trimmedOptions) {
		await query('INSERT INTO bet_options (bet_id, title, current_odds) VALUES ($1, $2, $3)', [
			bet.id,
			optionTitle,
			equalOdds,
		]);
	}

	if (suggestionId) {
		await query(
			"UPDATE suggestions SET status = 'approved', admin_notes = 'Created as market' WHERE id = $1",
			[suggestionId],
		);
	}

	const optionsResult = await query('SELECT * FROM bet_options WHERE bet_id = $1', [bet.id]);

	return NextResponse.json(
		{
			bet: {
				...bet,
				options: optionsResult.rows,
			},
		},
		{ status: 201 },
	);
}
