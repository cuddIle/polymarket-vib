import { renderWithProviders } from '@/__tests__/test-utils';
import type { Suggestion } from '@/types/suggestion';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SuggestionList } from './SuggestionList';

const mockSuggestions: Suggestion[] = [
	{
		id: 1,
		userId: 1,
		title: 'Add NBA bets',
		description: 'Would love to bet on NBA games',
		status: 'pending',
		adminNotes: null,
		createdAt: '2025-01-15T10:00:00Z',
	},
	{
		id: 2,
		userId: 2,
		username: 'john',
		title: 'Crypto market bets',
		description: '',
		status: 'approved',
		adminNotes: 'Great idea!',
		createdAt: '2025-01-14T10:00:00Z',
	},
	{
		id: 3,
		userId: 3,
		title: 'Political bets',
		description: 'Election predictions',
		status: 'rejected',
		adminNotes: 'Not appropriate',
		createdAt: '2025-01-13T10:00:00Z',
	},
];

describe('SuggestionList', () => {
	it('renders empty state when no suggestions', () => {
		renderWithProviders(<SuggestionList suggestions={[]} />);
		expect(screen.getByText('No suggestions yet')).toBeInTheDocument();
	});

	it('renders suggestion titles', () => {
		renderWithProviders(<SuggestionList suggestions={mockSuggestions} />);
		expect(screen.getByText('Add NBA bets')).toBeInTheDocument();
		expect(screen.getByText('Crypto market bets')).toBeInTheDocument();
		expect(screen.getByText('Political bets')).toBeInTheDocument();
	});

	it('renders suggestion descriptions', () => {
		renderWithProviders(<SuggestionList suggestions={mockSuggestions} />);
		expect(screen.getByText('Would love to bet on NBA games')).toBeInTheDocument();
	});

	it('renders status badges', () => {
		renderWithProviders(<SuggestionList suggestions={mockSuggestions} />);
		expect(screen.getByText('pending')).toBeInTheDocument();
		expect(screen.getByText('approved')).toBeInTheDocument();
		expect(screen.getByText('rejected')).toBeInTheDocument();
	});

	it('renders admin notes when present', () => {
		renderWithProviders(<SuggestionList suggestions={mockSuggestions} />);
		expect(screen.getByText('Admin notes: Great idea!')).toBeInTheDocument();
		expect(screen.getByText('Admin notes: Not appropriate')).toBeInTheDocument();
	});

	it('renders formatted dates', () => {
		renderWithProviders(<SuggestionList suggestions={mockSuggestions} />);
		// The dates should be formatted using toLocaleDateString
		expect(screen.getAllByText(/\d{1,2}\/\d{1,2}\/\d{4}/).length).toBeGreaterThan(0);
	});
});
