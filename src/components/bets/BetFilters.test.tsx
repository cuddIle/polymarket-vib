import { renderWithProviders } from '@/__tests__/test-utils';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BetFilters } from './BetFilters';

const mockPush = vi.fn();
const mockSearchParams = new URLSearchParams();

vi.mock('next/navigation', () => ({
	useRouter: () => ({ push: mockPush }),
	useSearchParams: () => mockSearchParams,
}));

beforeEach(() => {
	vi.clearAllMocks();
});

describe('BetFilters', () => {
	it('returns null when no labels', () => {
		renderWithProviders(<BetFilters labels={[]} />);
		expect(screen.queryByText('All')).not.toBeInTheDocument();
	});

	it('renders "All" filter pill', () => {
		renderWithProviders(<BetFilters labels={['crypto']} />);
		expect(screen.getByText('All')).toBeInTheDocument();
	});

	it('renders label filter pills', () => {
		renderWithProviders(<BetFilters labels={['crypto', 'sports', 'politics']} />);
		expect(screen.getByText('crypto')).toBeInTheDocument();
		expect(screen.getByText('sports')).toBeInTheDocument();
		expect(screen.getByText('politics')).toBeInTheDocument();
	});

	it('navigates with label param when clicking a label', async () => {
		const user = userEvent.setup();
		renderWithProviders(<BetFilters labels={['crypto']} />);
		await user.click(screen.getByText('crypto'));
		expect(mockPush).toHaveBeenCalledWith('/?label=crypto');
	});

	it('removes label param when clicking "All"', async () => {
		const user = userEvent.setup();
		renderWithProviders(<BetFilters labels={['crypto']} />);
		await user.click(screen.getByText('All'));
		expect(mockPush).toHaveBeenCalledWith('/?');
	});
});
