import { describe, expect, it } from 'vitest';
import {
	validateCreateBet,
	validateLogin,
	validatePlaceBet,
	validateRegister,
	validateSuggestion,
} from './validators';

describe('validateLogin', () => {
	it('returns valid for correct input', () => {
		const result = validateLogin({ username: 'testuser', password: 'password123' });
		expect(result.valid).toBe(true);
		expect(result.errors).toHaveLength(0);
	});

	it('returns invalid for null input', () => {
		const result = validateLogin(null);
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Invalid request body');
	});

	it('returns invalid for undefined input', () => {
		const result = validateLogin(undefined);
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Invalid request body');
	});

	it('returns invalid for non-object input', () => {
		const result = validateLogin('string');
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Invalid request body');
	});

	it('returns error when username is missing', () => {
		const result = validateLogin({ password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username is required');
	});

	it('returns error when username is empty string', () => {
		const result = validateLogin({ username: '   ', password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username is required');
	});

	it('returns error when username is not a string', () => {
		const result = validateLogin({ username: 123, password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username is required');
	});

	it('returns error when password is missing', () => {
		const result = validateLogin({ username: 'testuser' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Password is required');
	});

	it('returns error when password is empty', () => {
		const result = validateLogin({ username: 'testuser', password: '' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Password is required');
	});

	it('returns error when password is not a string', () => {
		const result = validateLogin({ username: 'testuser', password: 123 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Password is required');
	});

	it('returns multiple errors when both fields are missing', () => {
		const result = validateLogin({});
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username is required');
		expect(result.errors).toContain('Password is required');
	});
});

describe('validateRegister', () => {
	it('returns valid for correct input', () => {
		const result = validateRegister({ username: 'testuser', password: 'password123' });
		expect(result.valid).toBe(true);
		expect(result.errors).toHaveLength(0);
	});

	it('returns invalid for null input', () => {
		const result = validateRegister(null);
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Invalid request body');
	});

	it('returns error when username is too short', () => {
		const result = validateRegister({ username: 'ab', password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username must be at least 3 characters');
	});

	it('returns error when username is exactly 3 chars (valid)', () => {
		const result = validateRegister({ username: 'abc', password: 'password123' });
		expect(result.valid).toBe(true);
	});

	it('returns error when username is too long', () => {
		const result = validateRegister({ username: 'a'.repeat(51), password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username must be at most 50 characters');
	});

	it('returns error when username has special characters', () => {
		const result = validateRegister({ username: 'test@user', password: 'password123' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Username can only contain letters, numbers, and underscores');
	});

	it('allows underscores in username', () => {
		const result = validateRegister({ username: 'test_user_123', password: 'password123' });
		expect(result.valid).toBe(true);
	});

	it('returns error when password is too short', () => {
		const result = validateRegister({ username: 'testuser', password: '12345' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Password must be at least 6 characters');
	});

	it('returns valid when password is exactly 6 chars', () => {
		const result = validateRegister({ username: 'testuser', password: '123456' });
		expect(result.valid).toBe(true);
	});

	it('returns multiple errors for invalid username and password', () => {
		const result = validateRegister({ username: 'a@', password: '12' });
		expect(result.valid).toBe(false);
		expect(result.errors.length).toBeGreaterThanOrEqual(2);
	});
});

describe('validateCreateBet', () => {
	const validBet = {
		title: 'Will BTC exceed $150K?',
		description: 'Prediction about Bitcoin price',
		labels: ['crypto'],
		options: ['Yes', 'No'],
	};

	it('returns valid for correct input', () => {
		const result = validateCreateBet(validBet);
		expect(result.valid).toBe(true);
		expect(result.errors).toHaveLength(0);
	});

	it('returns valid without optional fields', () => {
		const result = validateCreateBet({ title: 'Test', options: ['Yes', 'No'] });
		expect(result.valid).toBe(true);
	});

	it('returns invalid for null input', () => {
		const result = validateCreateBet(null);
		expect(result.valid).toBe(false);
	});

	it('returns error when title is missing', () => {
		const result = validateCreateBet({ options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title is required');
	});

	it('returns error when title is empty', () => {
		const result = validateCreateBet({ title: '   ', options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title is required');
	});

	it('returns error when title exceeds 255 characters', () => {
		const result = validateCreateBet({ title: 'x'.repeat(256), options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title must be at most 255 characters');
	});

	it('returns error when description is not a string', () => {
		const result = validateCreateBet({ title: 'Test', description: 123, options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Description must be a string');
	});

	it('returns error when labels is not an array', () => {
		const result = validateCreateBet({ title: 'Test', labels: 'crypto', options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Labels must be an array');
	});

	it('returns error when labels contain non-strings', () => {
		const result = validateCreateBet({ title: 'Test', labels: [123], options: ['Yes', 'No'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Each label must be a string');
	});

	it('returns error when options has fewer than 2 items', () => {
		const result = validateCreateBet({ title: 'Test', options: ['Yes'] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('At least 2 options are required');
	});

	it('returns error when options is not an array', () => {
		const result = validateCreateBet({ title: 'Test', options: 'not array' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('At least 2 options are required');
	});

	it('returns error when options exceed MAX_BET_OPTIONS', () => {
		const options = Array.from({ length: 11 }, (_, i) => `Option ${i}`);
		const result = validateCreateBet({ title: 'Test', options });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('At most 10 options are allowed');
	});

	it('returns error when an option is empty', () => {
		const result = validateCreateBet({ title: 'Test', options: ['Yes', ''] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Each option must be a non-empty string');
	});

	it('returns error when an option is not a string', () => {
		const result = validateCreateBet({ title: 'Test', options: ['Yes', 123] });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Each option must be a non-empty string');
	});

	it('returns error for invalid resolution date', () => {
		const result = validateCreateBet({
			title: 'Test',
			options: ['Yes', 'No'],
			resolutionDate: 'not-a-date',
		});
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Resolution date must be a valid date');
	});

	it('accepts valid resolution date', () => {
		const result = validateCreateBet({
			title: 'Test',
			options: ['Yes', 'No'],
			resolutionDate: '2025-12-31',
		});
		expect(result.valid).toBe(true);
	});

	it('accepts exactly 10 options', () => {
		const options = Array.from({ length: 10 }, (_, i) => `Option ${i}`);
		const result = validateCreateBet({ title: 'Test', options });
		expect(result.valid).toBe(true);
	});
});

describe('validatePlaceBet', () => {
	it('returns valid for correct input', () => {
		const result = validatePlaceBet({ betId: 1, optionId: 2, amount: 50 });
		expect(result.valid).toBe(true);
		expect(result.errors).toHaveLength(0);
	});

	it('returns invalid for null input', () => {
		const result = validatePlaceBet(null);
		expect(result.valid).toBe(false);
	});

	it('returns error when betId is missing', () => {
		const result = validatePlaceBet({ optionId: 2, amount: 50 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Valid bet ID is required');
	});

	it('returns error when betId is not an integer', () => {
		const result = validatePlaceBet({ betId: 1.5, optionId: 2, amount: 50 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Valid bet ID is required');
	});

	it('returns error when betId is a string', () => {
		const result = validatePlaceBet({ betId: '1', optionId: 2, amount: 50 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Valid bet ID is required');
	});

	it('returns error when optionId is missing', () => {
		const result = validatePlaceBet({ betId: 1, amount: 50 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Valid option ID is required');
	});

	it('returns error when amount is below minimum', () => {
		const result = validatePlaceBet({ betId: 1, optionId: 2, amount: 0 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Bet amount must be at least 1');
	});

	it('returns error when amount is negative', () => {
		const result = validatePlaceBet({ betId: 1, optionId: 2, amount: -10 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Bet amount must be at least 1');
	});

	it('accepts minimum bet amount of 1', () => {
		const result = validatePlaceBet({ betId: 1, optionId: 2, amount: 1 });
		expect(result.valid).toBe(true);
	});

	it('returns multiple errors when all fields are invalid', () => {
		const result = validatePlaceBet({});
		expect(result.valid).toBe(false);
		expect(result.errors.length).toBe(3);
	});
});

describe('validateSuggestion', () => {
	it('returns valid for correct input', () => {
		const result = validateSuggestion({ title: 'My Suggestion', description: 'Details here' });
		expect(result.valid).toBe(true);
		expect(result.errors).toHaveLength(0);
	});

	it('returns valid with title only', () => {
		const result = validateSuggestion({ title: 'My Suggestion' });
		expect(result.valid).toBe(true);
	});

	it('returns invalid for null input', () => {
		const result = validateSuggestion(null);
		expect(result.valid).toBe(false);
	});

	it('returns error when title is missing', () => {
		const result = validateSuggestion({});
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title is required');
	});

	it('returns error when title is empty', () => {
		const result = validateSuggestion({ title: '  ' });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title is required');
	});

	it('returns error when title exceeds 255 characters', () => {
		const result = validateSuggestion({ title: 'x'.repeat(256) });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Title must be at most 255 characters');
	});

	it('returns error when description is not a string', () => {
		const result = validateSuggestion({ title: 'Test', description: 123 });
		expect(result.valid).toBe(false);
		expect(result.errors).toContain('Description must be a string');
	});

	it('allows string description', () => {
		const result = validateSuggestion({ title: 'Test', description: 'A valid description' });
		expect(result.valid).toBe(true);
	});
});
