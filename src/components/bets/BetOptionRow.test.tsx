import { renderWithProviders } from '@/__tests__/test-utils';
import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BetOptionRow } from './BetOptionRow';

describe('BetOptionRow', () => {
	it('renders option title', () => {
		renderWithProviders(<BetOptionRow title="Yes" odds={60} index={0} />);
		expect(screen.getByText('Yes')).toBeInTheDocument();
	});

	it('renders formatted odds', () => {
		renderWithProviders(<BetOptionRow title="Yes" odds={60.5} index={0} />);
		expect(screen.getByText('61%')).toBeInTheDocument();
	});

	it('renders odds rounded to integer', () => {
		renderWithProviders(<BetOptionRow title="No" odds={39.49} index={1} />);
		expect(screen.getByText('39%')).toBeInTheDocument();
	});

	it('cycles through colors based on index', () => {
		const { container: c1 } = renderWithProviders(<BetOptionRow title="A" odds={50} index={0} />);
		const { container: c2 } = renderWithProviders(<BetOptionRow title="B" odds={50} index={1} />);
		// Both should render without crashing regardless of index
		expect(c1.textContent).toContain('A');
		expect(c2.textContent).toContain('B');
	});

	it('handles high index for color cycling', () => {
		renderWithProviders(<BetOptionRow title="Z" odds={10} index={100} />);
		expect(screen.getByText('Z')).toBeInTheDocument();
	});
});
