'use client';

import { Box, Button, Stack, Text, TextInput, Textarea } from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SuggestionForm() {
	const router = useRouter();
	const [title, setTitle] = useState('');
	const [description, setDescription] = useState('');
	const [loading, setLoading] = useState(false);

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!title.trim()) return;

		setLoading(true);
		try {
			const res = await fetch('/api/suggestions', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ title, description }),
			});

			if (!res.ok) {
				const data = await res.json();
				notifications.show({
					title: 'Error',
					message: data.error || 'Failed to submit suggestion',
					color: 'red',
				});
				return;
			}

			notifications.show({
				title: 'Success',
				message: 'Your suggestion has been submitted!',
				color: 'green',
			});

			setTitle('');
			setDescription('');
			router.refresh();
		} catch {
			notifications.show({
				title: 'Error',
				message: 'Something went wrong',
				color: 'red',
			});
		} finally {
			setLoading(false);
		}
	};

	return (
		<Box
			p="lg"
			style={{
				backgroundColor: 'var(--pm-surface)',
				border: '1px solid var(--pm-border)',
				borderRadius: 12,
			}}
		>
			<Text fw={600} mb="md" c="var(--pm-text)">
				Suggest a Market
			</Text>
			<form onSubmit={handleSubmit}>
				<Stack gap="md">
					<TextInput
						label="Title"
						placeholder="e.g., Will team X win the championship?"
						value={title}
						onChange={(e) => setTitle(e.currentTarget.value)}
						required
						maxLength={255}
					/>
					<Textarea
						label="Description"
						placeholder="Provide details about the market, resolution criteria, etc."
						value={description}
						onChange={(e) => setDescription(e.currentTarget.value)}
						minRows={3}
					/>
					<Button type="submit" loading={loading} disabled={!title.trim()}>
						Submit Suggestion
					</Button>
				</Stack>
			</form>
		</Box>
	);
}
