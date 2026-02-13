import { query } from '@/lib/db';
import { verifyAuth } from '@/lib/middleware';
import { validateSuggestion } from '@/lib/validators';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import type { QueryResultRow } from 'pg';

export async function GET(request: NextRequest) {
	const auth = await verifyAuth(request);
	if (!auth) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	let result: { rows: QueryResultRow[] };
	if (auth.isAdmin) {
		result = await query(
			`SELECT s.*, u.username
			 FROM suggestions s
			 JOIN users u ON u.id = s.user_id
			 ORDER BY s.created_at DESC`,
		);
	} else {
		result = await query('SELECT * FROM suggestions WHERE user_id = $1 ORDER BY created_at DESC', [
			auth.userId,
		]);
	}

	return NextResponse.json({
		suggestions: result.rows.map((s) => ({
			id: s.id,
			userId: s.user_id,
			username: s.username,
			title: s.title,
			description: s.description,
			status: s.status,
			adminNotes: s.admin_notes,
			createdAt: s.created_at,
		})),
	});
}

export async function POST(request: NextRequest) {
	const auth = await verifyAuth(request);
	if (!auth) {
		return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
	}

	const body = await request.json();
	const validation = validateSuggestion(body);
	if (!validation.valid) {
		return NextResponse.json({ error: validation.errors[0] }, { status: 400 });
	}

	const { title, description } = body;
	const result = await query(
		'INSERT INTO suggestions (user_id, title, description) VALUES ($1, $2, $3) RETURNING *',
		[auth.userId, title.trim(), description?.trim() || ''],
	);

	return NextResponse.json({ suggestion: result.rows[0] }, { status: 201 });
}
