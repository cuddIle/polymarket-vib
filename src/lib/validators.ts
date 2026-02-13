import { MAX_BET_OPTIONS, MIN_BET_AMOUNT } from './constants';

interface ValidationResult {
	valid: boolean;
	errors: string[];
}

export function validateLogin(data: unknown): ValidationResult {
	const errors: string[] = [];
	if (!data || typeof data !== 'object') return { valid: false, errors: ['Invalid request body'] };
	const { username, password } = data as Record<string, unknown>;

	if (!username || typeof username !== 'string' || username.trim().length === 0) {
		errors.push('Username is required');
	}
	if (!password || typeof password !== 'string' || password.length === 0) {
		errors.push('Password is required');
	}

	return { valid: errors.length === 0, errors };
}

export function validateRegister(data: unknown): ValidationResult {
	const errors: string[] = [];
	if (!data || typeof data !== 'object') return { valid: false, errors: ['Invalid request body'] };
	const { username, password } = data as Record<string, unknown>;

	if (!username || typeof username !== 'string' || username.trim().length < 3) {
		errors.push('Username must be at least 3 characters');
	}
	if (typeof username === 'string' && username.length > 50) {
		errors.push('Username must be at most 50 characters');
	}
	if (typeof username === 'string' && !/^[a-zA-Z0-9_]+$/.test(username)) {
		errors.push('Username can only contain letters, numbers, and underscores');
	}
	if (!password || typeof password !== 'string' || password.length < 6) {
		errors.push('Password must be at least 6 characters');
	}

	return { valid: errors.length === 0, errors };
}

export function validateCreateBet(data: unknown): ValidationResult {
	const errors: string[] = [];
	if (!data || typeof data !== 'object') return { valid: false, errors: ['Invalid request body'] };
	const { title, description, labels, options, resolutionDate } = data as Record<string, unknown>;

	if (!title || typeof title !== 'string' || title.trim().length === 0) {
		errors.push('Title is required');
	}
	if (typeof title === 'string' && title.length > 255) {
		errors.push('Title must be at most 255 characters');
	}
	if (description !== undefined && typeof description !== 'string') {
		errors.push('Description must be a string');
	}
	if (labels !== undefined && !Array.isArray(labels)) {
		errors.push('Labels must be an array');
	}
	if (Array.isArray(labels) && labels.some((l) => typeof l !== 'string')) {
		errors.push('Each label must be a string');
	}
	if (!Array.isArray(options) || options.length < 2) {
		errors.push('At least 2 options are required');
	}
	if (Array.isArray(options) && options.length > MAX_BET_OPTIONS) {
		errors.push(`At most ${MAX_BET_OPTIONS} options are allowed`);
	}
	if (
		Array.isArray(options) &&
		options.some((o) => typeof o !== 'string' || o.trim().length === 0)
	) {
		errors.push('Each option must be a non-empty string');
	}
	if (resolutionDate !== undefined) {
		const date = new Date(resolutionDate as string);
		if (Number.isNaN(date.getTime())) {
			errors.push('Resolution date must be a valid date');
		}
	}

	return { valid: errors.length === 0, errors };
}

export function validatePlaceBet(data: unknown): ValidationResult {
	const errors: string[] = [];
	if (!data || typeof data !== 'object') return { valid: false, errors: ['Invalid request body'] };
	const { betId, optionId, amount } = data as Record<string, unknown>;

	if (!betId || typeof betId !== 'number' || !Number.isInteger(betId)) {
		errors.push('Valid bet ID is required');
	}
	if (!optionId || typeof optionId !== 'number' || !Number.isInteger(optionId)) {
		errors.push('Valid option ID is required');
	}
	if (!amount || typeof amount !== 'number' || amount < MIN_BET_AMOUNT) {
		errors.push(`Bet amount must be at least ${MIN_BET_AMOUNT}`);
	}

	return { valid: errors.length === 0, errors };
}

export function validateSuggestion(data: unknown): ValidationResult {
	const errors: string[] = [];
	if (!data || typeof data !== 'object') return { valid: false, errors: ['Invalid request body'] };
	const { title, description } = data as Record<string, unknown>;

	if (!title || typeof title !== 'string' || title.trim().length === 0) {
		errors.push('Title is required');
	}
	if (typeof title === 'string' && title.length > 255) {
		errors.push('Title must be at most 255 characters');
	}
	if (description !== undefined && typeof description !== 'string') {
		errors.push('Description must be a string');
	}

	return { valid: errors.length === 0, errors };
}
