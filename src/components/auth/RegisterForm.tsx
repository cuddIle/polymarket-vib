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
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function RegisterForm() {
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
			const res = await fetch('/api/auth/register', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ username, password }),
			});

			const data = await res.json();
			if (!res.ok) {
				setError(data.error || 'Registration failed');
				return;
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
					Create account
				</Title>
				<form onSubmit={handleSubmit}>
					<Stack gap="md">
						<TextInput
							label="Username"
							placeholder="Choose a username"
							value={username}
							onChange={(e) => setUsername(e.currentTarget.value)}
							required
							minLength={3}
						/>
						<PasswordInput
							label="Password"
							placeholder="Choose a password (min 6 chars)"
							value={password}
							onChange={(e) => setPassword(e.currentTarget.value)}
							required
							minLength={6}
						/>
						{error && (
							<Text c="var(--pm-red)" size="sm">
								{error}
							</Text>
						)}
						<Button type="submit" loading={loading} fullWidth size="md">
							Sign Up
						</Button>
						<Flex justify="center">
							<Text size="sm" c="var(--pm-text-secondary)">
								Already have an account?{' '}
								<Anchor href="/login" c="var(--pm-blue)" fw={500}>
									Sign in
								</Anchor>
							</Text>
						</Flex>
					</Stack>
				</form>
			</Box>
		</Stack>
	);
}
