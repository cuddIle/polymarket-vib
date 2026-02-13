import { query } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
	const result = await query('SELECT DISTINCT unnest(labels) AS label FROM bets ORDER BY label');
	const labels = result.rows.map((r) => r.label as string);
	return NextResponse.json({ labels });
}
