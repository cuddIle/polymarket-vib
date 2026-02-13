export function calculatePayout(amount: number, oddsPercentage: number): number {
	if (oddsPercentage <= 0 || oddsPercentage >= 100) {
		throw new Error('Odds must be between 0 and 100 exclusive');
	}
	return Math.round((amount / (oddsPercentage / 100)) * 100) / 100;
}

export function recalculateOdds(
	options: Array<{ id: number; totalAmount: number }>,
): Array<{ id: number; newOdds: number }> {
	const totalPool = options.reduce((sum, opt) => sum + opt.totalAmount, 0);

	if (totalPool === 0) {
		const equalOdds = Math.round((100 / options.length) * 100) / 100;
		return options.map((opt) => ({ id: opt.id, newOdds: equalOdds }));
	}

	return options.map((opt) => {
		let odds = (opt.totalAmount / totalPool) * 100;
		odds = Math.max(1, Math.min(99, odds));
		odds = Math.round(odds * 100) / 100;
		return { id: opt.id, newOdds: odds };
	});
}

export function oddsToMultiplier(oddsPercentage: number): string {
	const multiplier = 100 / oddsPercentage;
	return `${multiplier.toFixed(2)}x`;
}
