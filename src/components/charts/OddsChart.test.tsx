import { renderWithProviders } from '@/__tests__/test-utils';
import { screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { OddsChart } from './OddsChart';

// Mock the dynamic import of OddsChartInner
vi.mock('next/dynamic', () => ({
	default: () => {
		function MockChart({ data, optionNames }: any) {
			return (
				<div data-testid="mock-chart">
					{optionNames.map((name: string) => (
						<span key={name}>{name}</span>
					))}
					<span>{data.length} points</span>
				</div>
			);
		}
		return MockChart;
	},
}));

describe('OddsChart', () => {
	it('renders empty state when no data', () => {
		renderWithProviders(<OddsChart data={[]} optionNames={['Yes', 'No']} />);
		expect(screen.getByText('No trading history yet')).toBeInTheDocument();
	});

	it('renders chart title when data is present', () => {
		const data = [{ timestamp: '2025-01-01T12:00:00Z', Yes: 60, No: 40 }];
		renderWithProviders(<OddsChart data={data} optionNames={['Yes', 'No']} />);
		expect(screen.getByText('Probability Over Time')).toBeInTheDocument();
	});

	it('renders chart with option names', () => {
		const data = [{ timestamp: '2025-01-01T12:00:00Z', Yes: 60, No: 40 }];
		renderWithProviders(<OddsChart data={data} optionNames={['Yes', 'No']} />);
		expect(screen.getByTestId('mock-chart')).toBeInTheDocument();
		expect(screen.getByText('Yes')).toBeInTheDocument();
		expect(screen.getByText('No')).toBeInTheDocument();
	});

	it('passes data point count to chart', () => {
		const data = [
			{ timestamp: '2025-01-01T12:00:00Z', Yes: 60, No: 40 },
			{ timestamp: '2025-01-02T12:00:00Z', Yes: 55, No: 45 },
			{ timestamp: '2025-01-03T12:00:00Z', Yes: 70, No: 30 },
		];
		renderWithProviders(<OddsChart data={data} optionNames={['Yes', 'No']} />);
		expect(screen.getByText('3 points')).toBeInTheDocument();
	});
});
