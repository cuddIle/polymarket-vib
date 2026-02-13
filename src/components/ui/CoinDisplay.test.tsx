import { renderWithProviders } from '@/__tests__/test-utils';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CoinDisplay } from './CoinDisplay';

describe('CoinDisplay', () => {
	it('renders the amount', () => {
		renderWithProviders(<CoinDisplay amount={500} />);
		expect(screen.getByText('500')).toBeInTheDocument();
	});

	it('renders "coins" label', () => {
		renderWithProviders(<CoinDisplay amount={100} />);
		expect(screen.getByText('coins')).toBeInTheDocument();
	});

	it('formats large numbers with locale string', () => {
		renderWithProviders(<CoinDisplay amount={1000} />);
		expect(screen.getByText('1,000')).toBeInTheDocument();
	});

	it('formats very large numbers', () => {
		renderWithProviders(<CoinDisplay amount={1000000} />);
		expect(screen.getByText('1,000,000')).toBeInTheDocument();
	});

	it('renders zero amount', () => {
		renderWithProviders(<CoinDisplay amount={0} />);
		expect(screen.getByText('0')).toBeInTheDocument();
	});
});
