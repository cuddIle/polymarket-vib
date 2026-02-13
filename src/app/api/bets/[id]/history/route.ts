import { query } from '@/lib/db';
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const { id } = await params;
	const betId = Number.parseInt(id);
	if (Number.isNaN(betId)) {
		return NextResponse.json({ error: 'Invalid bet ID' }, { status: 400 });
	}

	const result = await query(
		`SELECT bh.recorded_at, bh.odds, bh.total_volume, bo.title AS option_title
		 FROM bet_history bh
		 JOIN bet_options bo ON bo.id = bh.option_id
		 WHERE bh.bet_id = $1
		 ORDER BY bh.recorded_at ASC`,
		[betId],
	);

	const dataMap = new Map<string, Record<string, number | string>>();
	for (const row of result.rows) {
		const ts = new Date(row.recorded_at).toISOString();
		if (!dataMap.has(ts)) {
			dataMap.set(ts, { timestamp: ts });
		}
		const point = dataMap.get(ts);
		if (point) {
			point[row.option_title] = Number.parseFloat(row.odds);
		}
	}

	return NextResponse.json({
		history: Array.from(dataMap.values()),
	});
}
