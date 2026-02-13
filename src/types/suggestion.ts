export interface Suggestion {
	id: number;
	userId: number;
	username?: string;
	title: string;
	description: string;
	status: 'pending' | 'approved' | 'rejected';
	adminNotes: string | null;
	createdAt: string;
}
