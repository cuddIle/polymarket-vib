import { renderWithProviders } from '@/__tests__/test-utils';
import { describe, expect, it, vi } from 'vitest';
import { DailyBonusNotification } from './DailyBonusNotification';

const mockShow = vi.fn();
vi.mock('@mantine/notifications', () => ({
	notifications: {
		show: (...args: unknown[]) => mockShow(...args),
	},
}));

describe('DailyBonusNotification', () => {
	it('shows notification when awarded is true', () => {
		renderWithProviders(<DailyBonusNotification awarded={true} />);
		expect(mockShow).toHaveBeenCalledWith(
			expect.objectContaining({
				title: 'Daily Bonus!',
				message: 'You received 10 coins for logging in today!',
			}),
		);
	});

	it('does not show notification when awarded is false', () => {
		mockShow.mockClear();
		renderWithProviders(<DailyBonusNotification awarded={false} />);
		expect(mockShow).not.toHaveBeenCalled();
	});

	it('renders no visible content', () => {
		const { container } = renderWithProviders(<DailyBonusNotification awarded={false} />);
		// Should have no visible elements (only Mantine's injected style tags)
		expect(container.querySelector('div > *:not(style)')).toBeNull();
	});
});
