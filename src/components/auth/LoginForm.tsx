'use client';

import {
	Anchor,
	Box,
	Button,
	Flex,
	PasswordInput,
	Stack,
	Text,
	TextInput,
	Title,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function LoginForm() {
	const router = useRouter();
	const [username, setUsername] = useState('');
	const [password, setPassword] = useState('');
	const [loading, setLoading] = useState(false);
	const [error, setError] = useState('');

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setLoading(true);
		setError('');

		try {
			const res = await fetch('/api/auth/login', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ username, password }),
			});

			const data = await res.json();
			if (!res.ok) {
				setError(data.error || 'Login failed');
				return;
			}

			if (data.dailyBonusAwarded) {
				notifications.show({
					title: 'Daily Bonus!',
					message: 'You received 10 coins for logging in today!',
					color: 'teal',
					autoClose: 5000,
				});
			}

			router.push('/');
			router.refresh();
			window.dispatchEvent(new Event('auth-state-change'));
		} catch {
			setError('Something went wrong');
		} finally {
			setLoading(false);
		}
	};

	return (
		<Stack align="center" gap="xl">
			<Title order={1} fw={800} c="var(--pm-text)">
				Polymarket
			</Title>
			<Box
				w={400}
				p="xl"
				style={{
					backgroundColor: 'var(--pm-surface)',
					border: '1px solid var(--pm-border)',
					borderRadius: 12,
				}}
			>
				<Title order={3} ta="center" mb="lg" c="var(--pm-text)">
					Sign in
				</Title>
				<form onSubmit={handleSubmit}>
					<Stack gap="md">
						<TextInput
							label="Username"
							placeholder="Enter your username"
							value={username}
							onChange={(e) => setUsername(e.currentTarget.value)}
							required
						/>
						<PasswordInput
							label="Password"
							placeholder="Enter your password"
							value={password}
							onChange={(e) => setPassword(e.currentTarget.value)}
							required
						/>
						{error && (
							<Text c="var(--pm-red)" size="sm">
								{error}
							</Text>
						)}
						<Button type="submit" loading={loading} fullWidth size="md">
							Sign In
						</Button>
						<Flex justify="center">
							<Text size="sm" c="var(--pm-text-secondary)">
								Don&apos;t have an account?{' '}
								<Anchor href="/register" c="var(--pm-blue)" fw={500}>
									Sign up
								</Anchor>
							</Text>
						</Flex>
					</Stack>
				</form>
			</Box>
		</Stack>
	);
}
