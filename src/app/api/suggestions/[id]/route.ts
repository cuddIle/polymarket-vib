import { query } from '@/lib/db';
import { requireAdmin } from '@/lib/middleware';
import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
	const admin = await requireAdmin(request);
	if (!admin) {
		return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
	}

	const { id } = await params;
	const suggestionId = Number.parseInt(id);
	if (Number.isNaN(suggestionId)) {
		return NextResponse.json({ error: 'Invalid suggestion ID' }, { status: 400 });
	}

	const body = await request.json();
	const { status, adminNotes } = body;

	if (!status || !['approved', 'rejected'].includes(status)) {
		return NextResponse.json({ error: 'Status must be "approved" or "rejected"' }, { status: 400 });
	}

	const result = await query(
		'UPDATE suggestions SET status = $1, admin_notes = $2 WHERE id = $3 RETURNING *',
		[status, adminNotes || null, suggestionId],
	);

	if (result.rows.length === 0) {
		return NextResponse.json({ error: 'Suggestion not found' }, { status: 404 });
	}

	return NextResponse.json({ suggestion: result.rows[0] });
}
