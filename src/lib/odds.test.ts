import { describe, expect, it } from 'vitest';
import { calculatePayout, oddsToMultiplier, recalculateOdds } from './odds';

describe('calculatePayout', () => {
	it('calculates payout for 50% odds', () => {
		expect(calculatePayout(100, 50)).toBe(200);
	});

	it('calculates payout for 25% odds', () => {
		expect(calculatePayout(100, 25)).toBe(400);
	});

	it('calculates payout for 75% odds', () => {
		expect(calculatePayout(100, 75)).toBeCloseTo(133.33, 2);
	});

	it('calculates payout for small amount', () => {
		expect(calculatePayout(10, 50)).toBe(20);
	});

	it('calculates payout for 1% odds (high risk)', () => {
		expect(calculatePayout(10, 1)).toBe(1000);
	});

	it('calculates payout for 99% odds (low risk)', () => {
		expect(calculatePayout(100, 99)).toBeCloseTo(101.01, 2);
	});

	it('throws for odds of 0', () => {
		expect(() => calculatePayout(100, 0)).toThrow('Odds must be between 0 and 100 exclusive');
	});

	it('throws for odds of 100', () => {
		expect(() => calculatePayout(100, 100)).toThrow('Odds must be between 0 and 100 exclusive');
	});

	it('throws for negative odds', () => {
		expect(() => calculatePayout(100, -10)).toThrow('Odds must be between 0 and 100 exclusive');
	});

	it('throws for odds above 100', () => {
		expect(() => calculatePayout(100, 150)).toThrow('Odds must be between 0 and 100 exclusive');
	});

	it('rounds to 2 decimal places', () => {
		const result = calculatePayout(33, 33);
		expect(result).toBe(100);
	});
});

describe('recalculateOdds', () => {
	it('returns equal odds when total pool is 0', () => {
		const options = [
			{ id: 1, totalAmount: 0 },
			{ id: 2, totalAmount: 0 },
		];
		const result = recalculateOdds(options);
		expect(result).toEqual([
			{ id: 1, newOdds: 50 },
			{ id: 2, newOdds: 50 },
		]);
	});

	it('returns equal odds for 3 options with empty pool', () => {
		const options = [
			{ id: 1, totalAmount: 0 },
			{ id: 2, totalAmount: 0 },
			{ id: 3, totalAmount: 0 },
		];
		const result = recalculateOdds(options);
		const expectedOdds = Math.round((100 / 3) * 100) / 100;
		for (const r of result) {
			expect(r.newOdds).toBe(expectedOdds);
		}
	});

	it('calculates odds proportionally', () => {
		const options = [
			{ id: 1, totalAmount: 70 },
			{ id: 2, totalAmount: 30 },
		];
		const result = recalculateOdds(options);
		expect(result[0].newOdds).toBe(70);
		expect(result[1].newOdds).toBe(30);
	});

	it('clamps odds to minimum of 1', () => {
		const options = [
			{ id: 1, totalAmount: 999 },
			{ id: 2, totalAmount: 1 },
		];
		const result = recalculateOdds(options);
		expect(result[1].newOdds).toBeGreaterThanOrEqual(1);
	});

	it('clamps odds to maximum of 99', () => {
		const options = [
			{ id: 1, totalAmount: 999 },
			{ id: 2, totalAmount: 1 },
		];
		const result = recalculateOdds(options);
		expect(result[0].newOdds).toBeLessThanOrEqual(99);
	});

	it('handles single dominant option', () => {
		const options = [
			{ id: 1, totalAmount: 1000 },
			{ id: 2, totalAmount: 0 },
		];
		// totalPool = 1000, option 1 = 100% -> clamped to 99
		// option 2 = 0% -> clamped to 1 (since max(1, min(99, 0)) = 1)
		const result = recalculateOdds(options);
		expect(result[0].newOdds).toBe(99);
		expect(result[1].newOdds).toBe(1);
	});

	it('rounds odds to 2 decimal places', () => {
		const options = [
			{ id: 1, totalAmount: 33 },
			{ id: 2, totalAmount: 33 },
			{ id: 3, totalAmount: 34 },
		];
		const result = recalculateOdds(options);
		for (const r of result) {
			const decimalStr = r.newOdds.toString();
			const decimalParts = decimalStr.split('.');
			if (decimalParts.length > 1) {
				expect(decimalParts[1].length).toBeLessThanOrEqual(2);
			}
		}
	});

	it('preserves option IDs', () => {
		const options = [
			{ id: 42, totalAmount: 50 },
			{ id: 99, totalAmount: 50 },
		];
		const result = recalculateOdds(options);
		expect(result[0].id).toBe(42);
		expect(result[1].id).toBe(99);
	});
});

describe('oddsToMultiplier', () => {
	it('converts 50% odds to 2.00x', () => {
		expect(oddsToMultiplier(50)).toBe('2.00x');
	});

	it('converts 25% odds to 4.00x', () => {
		expect(oddsToMultiplier(25)).toBe('4.00x');
	});

	it('converts 10% odds to 10.00x', () => {
		expect(oddsToMultiplier(10)).toBe('10.00x');
	});

	it('converts 100% odds to 1.00x', () => {
		expect(oddsToMultiplier(100)).toBe('1.00x');
	});

	it('converts 1% odds to 100.00x', () => {
		expect(oddsToMultiplier(1)).toBe('100.00x');
	});

	it('converts 33% odds correctly', () => {
		expect(oddsToMultiplier(33)).toBe('3.03x');
	});
});
