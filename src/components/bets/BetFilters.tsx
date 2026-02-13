'use client';

import { Group, ScrollArea, Text, UnstyledButton } from '@mantine/core';
import { useRouter, useSearchParams } from 'next/navigation';

interface BetFiltersProps {
	labels: string[];
}

export function BetFilters({ labels }: BetFiltersProps) {
	const router = useRouter();
	const searchParams = useSearchParams();
	const activeLabel = searchParams.get('label');

	const handleClick = (label: string | null) => {
		const params = new URLSearchParams(searchParams.toString());
		if (label) {
			params.set('label', label);
		} else {
			params.delete('label');
		}
		router.push(`/?${params.toString()}`);
	};

	if (labels.length === 0) return null;

	return (
		<ScrollArea type="never">
			<Group gap={6} wrap="nowrap">
				<FilterPill label="All" active={!activeLabel} onClick={() => handleClick(null)} />
				{labels.map((label) => (
					<FilterPill
						key={label}
						label={label}
						active={activeLabel === label}
						onClick={() => handleClick(label)}
					/>
				))}
			</Group>
		</ScrollArea>
	);
}

function FilterPill({
	label,
	active,
	onClick,
}: { label: string; active: boolean; onClick: () => void }) {
	return (
		<UnstyledButton
			onClick={onClick}
			style={{
				padding: '5px 14px',
				borderRadius: 6,
				backgroundColor: active ? 'var(--pm-blue)' : 'transparent',
				transition: 'all 100ms ease',
				whiteSpace: 'nowrap',
			}}
		>
			<Text
				size="sm"
				fw={active ? 600 : 400}
				c={active ? 'white' : 'var(--pm-text-secondary)'}
				tt="capitalize"
			>
				{label}
			</Text>
		</UnstyledButton>
	);
}
