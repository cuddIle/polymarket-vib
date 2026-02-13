'use client';

import { CoinDisplay } from '@/components/ui/CoinDisplay';
import { useAuth } from '@/hooks/useAuth';
import { Box, Button, Container, Flex, Group, Menu, Text, UnstyledButton } from '@mantine/core';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

export function Navbar() {
	const { user, loading, logout } = useAuth();
	const pathname = usePathname();
	const router = useRouter();

	const handleLogout = async () => {
		await logout();
		router.push('/login');
		router.refresh();
	};

	if (pathname === '/login' || pathname === '/register') {
		return null;
	}

	return (
		<Box
			component="header"
			style={{
				borderBottom: '1px solid var(--pm-border)',
				backgroundColor: 'var(--pm-surface)',
				position: 'sticky',
				top: 0,
				zIndex: 100,
				height: 52,
			}}
		>
			<Container size="xl" h="100%">
				<Flex h="100%" align="center" justify="space-between">
					<Group gap="lg">
						<UnstyledButton component={Link} href="/">
							<Text size="md" fw={700} c="white" style={{ letterSpacing: -0.5 }}>
								Polymarket
							</Text>
						</UnstyledButton>

						<Group gap={2}>
							<NavLink href="/" label="Markets" active={pathname === '/'} />
							<NavLink
								href="/suggestions"
								label="Suggestions"
								active={pathname === '/suggestions'}
							/>
							{user?.isAdmin && (
								<NavLink href="/admin" label="Admin" active={pathname.startsWith('/admin')} />
							)}
						</Group>
					</Group>

					<Group gap="sm">
						{loading ? null : user ? (
							<>
								<CoinDisplay amount={user.coins} />
								<Menu shadow="lg" width={160} position="bottom-end">
									<Menu.Target>
										<UnstyledButton
											style={{
												padding: '5px 10px',
												borderRadius: 6,
												backgroundColor: 'var(--pm-surface-hover)',
											}}
										>
											<Text size="sm" fw={500} c="var(--pm-text)">
												{user.username}
											</Text>
										</UnstyledButton>
									</Menu.Target>
									<Menu.Dropdown>
										<Menu.Item c="var(--pm-red)" onClick={handleLogout}>
											Sign out
										</Menu.Item>
									</Menu.Dropdown>
								</Menu>
							</>
						) : (
							<Group gap={6}>
								<Button
									variant="subtle"
									component={Link}
									href="/login"
									size="xs"
									c="var(--pm-text-secondary)"
								>
									Log in
								</Button>
								<Button component={Link} href="/register" size="xs">
									Sign up
								</Button>
							</Group>
						)}
					</Group>
				</Flex>
			</Container>
		</Box>
	);
}

function NavLink({ href, label, active }: { href: string; label: string; active: boolean }) {
	return (
		<UnstyledButton
			component={Link}
			href={href}
			style={{
				padding: '5px 12px',
				borderRadius: 6,
				backgroundColor: active ? 'var(--pm-surface-active)' : 'transparent',
				transition: 'background-color 100ms',
			}}
		>
			<Text size="sm" fw={active ? 600 : 400} c={active ? 'white' : 'var(--pm-text-secondary)'}>
				{label}
			</Text>
		</UnstyledButton>
	);
}
