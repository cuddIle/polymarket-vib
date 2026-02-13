export interface BetOption {
	id: number;
	betId: number;
	title: string;
	currentOdds: number;
	totalAmount: number;
}

export interface Bet {
	id: number;
	title: string;
	description: string;
	labels: string[];
	status: 'open' | 'closed' | 'resolved';
	totalVolume: number;
	resolutionDate: string | null;
	resolvedOptionId: number | null;
	createdAt: string;
	updatedAt: string;
	options: BetOption[];
}

export interface BetHistory {
	id: number;
	betId: number;
	optionId: number;
	odds: number;
	totalVolume: number;
	recordedAt: string;
}

export interface UserBet {
	id: number;
	userId: number;
	betId: number;
	optionId: number;
	amount: number;
	oddsAtTime: number;
	potentialPayout: number;
	status: 'pending' | 'won' | 'lost';
	createdAt: string;
}

export interface PlaceBetRequest {
	betId: number;
	optionId: number;
	amount: number;
}

export interface ChartDataPoint {
	timestamp: string;
	[optionTitle: string]: number | string;
}
