'use client';

import { Group, Text, UnstyledButton } from '@mantine/core';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
	{ href: '/admin', label: 'Dashboard', exact: true },
	{ href: '/admin/bets/new', label: 'Create Market', exact: false },
	{ href: '/admin/suggestions', label: 'Suggestions', exact: false },
];

export function AdminNav() {
	const pathname = usePathname();

	return (
		<Group gap="lg" mb="lg" pb="md" style={{ borderBottom: '1px solid var(--pm-border)' }}>
			{links.map((link) => {
				const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
				return (
					<UnstyledButton key={link.href} component={Link} href={link.href}>
						<Text
							fw={active ? 600 : 400}
							c={active ? 'var(--pm-text)' : 'var(--pm-text-secondary)'}
							size="sm"
						>
							{link.label}
						</Text>
					</UnstyledButton>
				);
			})}
		</Group>
	);
}
