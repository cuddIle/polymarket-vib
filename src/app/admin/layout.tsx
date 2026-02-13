import { AdminNav } from '@/components/admin/AdminNav';
import { getSession } from '@/lib/auth';
import { Container } from '@mantine/core';
import { redirect } from 'next/navigation';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
	const session = await getSession();
	if (!session?.isAdmin) redirect('/');

	return (
		<Container size="xl" py="xl">
			<AdminNav />
			{children}
		</Container>
	);
}
