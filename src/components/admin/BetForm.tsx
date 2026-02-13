'use client';

import {
	ActionIcon,
	Autocomplete,
	Box,
	Button,
	Flex,
	Group,
	Stack,
	Text,
	TextInput,
	Textarea,
} from '@mantine/core';
import { notifications } from '@mantine/notifications';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

interface OptionItem {
	key: string;
	value: string;
}

interface BetFormProps {
	bet?: {
		id: number;
		title: string;
		description: string;
		labels: string[];
		resolutionDate: string | null;
	};
	existingLabels?: string[];
	suggestionId?: number;
	initialTitle?: string;
	initialDescription?: string;
}

export function BetForm({
	bet,
	existingLabels = [],
	suggestionId,
	initialTitle,
	initialDescription,
}: BetFormProps) {
	const router = useRouter();
	const isEdit = !!bet;
	const nextKey = useRef(2);

	const [title, setTitle] = useState(bet?.title || initialTitle || '');
	const [description, setDescription] = useState(bet?.description || initialDescription || '');
	const [labels, setLabels] = useState<string[]>(bet?.labels || []);
	const [labelInput, setLabelInput] = useState('');
	const [resolutionDate, setResolutionDate] = useState(
		bet?.resolutionDate ? new Date(bet.resolutionDate).toISOString().split('T')[0] : '',
	);
	const [options, setOptions] = useState<OptionItem[]>(
		isEdit
			? []
			: [
					{ key: '0', value: 'Yes' },
					{ key: '1', value: 'No' },
				],
	);
	const [loading, setLoading] = useState(false);

	const addOption = () => {
		setOptions([...options, { key: String(nextKey.current++), value: '' }]);
	};
	const removeOption = (key: string) => setOptions(options.filter((o) => o.key !== key));
	const updateOption = (key: string, value: string) => {
		setOptions(options.map((o) => (o.key === key ? { ...o, value } : o)));
	};

	const getDuplicateOptions = () => {
		const values = options.map((o) => o.value.trim().toLowerCase()).filter(Boolean);
		const seen = new Set<string>();
		const dupes = new Set<string>();
		for (const v of values) {
			if (seen.has(v)) dupes.add(v);
			seen.add(v);
		}
		return dupes;
	};

	const duplicates = getDuplicateOptions();

	const addLabel = (value: string) => {
		const trimmed = value.trim();
		if (trimmed && !labels.includes(trimmed)) {
			setLabels([...labels, trimmed]);
		}
		setLabelInput('');
	};

	const removeLabel = (label: string) => {
		setLabels(labels.filter((l) => l !== label));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();

		if (!isEdit && duplicates.size > 0) {
			notifications.show({
				title: 'Validation Error',
				message: 'Each option must be unique',
				color: 'red',
			});
			return;
		}

		setLoading(true);

		try {
			const url = isEdit ? `/api/bets/${bet.id}` : '/api/bets';
			const method = isEdit ? 'PUT' : 'POST';

			const body: Record<string, unknown> = {
				title,
				description,
				labels,
				resolutionDate: resolutionDate || null,
			};

			if (!isEdit) {
				body.options = options.map((o) => o.value).filter((v) => v.trim());
			}

			if (suggestionId) {
				body.suggestionId = suggestionId;
			}

			const res = await fetch(url, {
				method,
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(body),
			});

			if (!res.ok) {
				const data = await res.json();
				notifications.show({
					title: 'Error',
					message: data.error || 'Failed to save',
					color: 'red',
				});
				return;
			}

			notifications.show({
				title: 'Success',
				message: isEdit ? 'Market updated!' : 'Market created!',
				color: 'green',
			});

			router.push('/admin');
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

	const labelSuggestions = existingLabels.filter(
		(l) => !labels.includes(l) && l.toLowerCase().includes(labelInput.toLowerCase()),
	);

	return (
		<Box
			p="lg"
			style={{
				backgroundColor: 'var(--pm-surface)',
				border: '1px solid var(--pm-border)',
				borderRadius: 12,
			}}
		>
			<form onSubmit={handleSubmit}>
				<Stack gap="md">
					<TextInput
						label="Title"
						placeholder="Market title"
						value={title}
						onChange={(e) => setTitle(e.currentTarget.value)}
						required
						maxLength={255}
					/>
					<Textarea
						label="Description"
						placeholder="Detailed description and resolution criteria"
						value={description}
						onChange={(e) => setDescription(e.currentTarget.value)}
						minRows={4}
					/>

					<div>
						<Text fw={500} size="sm" mb={4} c="var(--pm-text)">
							Labels
						</Text>
						{labels.length > 0 && (
							<Group gap={6} mb="xs">
								{labels.map((label) => (
									<Group
										key={label}
										gap={4}
										style={{
											padding: '2px 8px',
											borderRadius: 4,
											backgroundColor: 'var(--pm-surface-hover)',
											fontSize: 13,
										}}
									>
										<Text size="xs" c="var(--pm-text)">
											{label}
										</Text>
										<Text
											size="xs"
											c="var(--pm-text-secondary)"
											style={{ cursor: 'pointer' }}
											onClick={() => removeLabel(label)}
										>
											x
										</Text>
									</Group>
								))}
							</Group>
						)}
						<Autocomplete
							placeholder="Type to search or add labels"
							value={labelInput}
							onChange={setLabelInput}
							data={labelSuggestions}
							onOptionSubmit={addLabel}
							onKeyDown={(e) => {
								if (e.key === 'Enter') {
									e.preventDefault();
									if (labelInput.trim()) {
										addLabel(labelInput);
									}
								}
							}}
						/>
					</div>

					<TextInput
						label="Resolution Date"
						type="date"
						value={resolutionDate}
						onChange={(e) => setResolutionDate(e.currentTarget.value)}
					/>

					{!isEdit && (
						<Stack gap="xs">
							<Text fw={500} size="sm" c="var(--pm-text)">
								Options
							</Text>
							{options.map((option, i) => {
								const isDuplicate =
									option.value.trim() !== '' && duplicates.has(option.value.trim().toLowerCase());
								return (
									<Group key={option.key} gap="xs">
										<TextInput
											placeholder={`Option ${i + 1}`}
											value={option.value}
											onChange={(e) => updateOption(option.key, e.currentTarget.value)}
											style={{ flex: 1 }}
											error={isDuplicate ? 'Duplicate option' : undefined}
										/>
										{options.length > 2 && (
											<ActionIcon
												variant="subtle"
												color="red"
												onClick={() => removeOption(option.key)}
											>
												X
											</ActionIcon>
										)}
									</Group>
								);
							})}
							<Flex>
								<Button variant="subtle" size="xs" onClick={addOption}>
									+ Add Option
								</Button>
							</Flex>
						</Stack>
					)}

					<Button
						type="submit"
						loading={loading}
						disabled={!isEdit && duplicates.size > 0}
						fullWidth
					>
						{isEdit ? 'Update Market' : 'Create Market'}
					</Button>
				</Stack>
			</form>
		</Box>
	);
}
