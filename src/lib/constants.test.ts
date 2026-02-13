import { describe, expect, it } from 'vitest';
import {
	AUTH_COOKIE_NAME,
	BCRYPT_ROUNDS,
	DAILY_BONUS,
	INITIAL_COINS,
	ITEMS_PER_PAGE,
	JWT_EXPIRY,
	MAX_BET_OPTIONS,
	MIN_BET_AMOUNT,
} from './constants';

describe('constants', () => {
	it('INITIAL_COINS is 500', () => {
		expect(INITIAL_COINS).toBe(500);
	});

	it('DAILY_BONUS is 10', () => {
		expect(DAILY_BONUS).toBe(10);
	});

	it('JWT_EXPIRY is 24h', () => {
		expect(JWT_EXPIRY).toBe('24h');
	});

	it('MAX_BET_OPTIONS is 10', () => {
		expect(MAX_BET_OPTIONS).toBe(10);
	});

	it('MIN_BET_AMOUNT is 1', () => {
		expect(MIN_BET_AMOUNT).toBe(1);
	});

	it('ITEMS_PER_PAGE is 20', () => {
		expect(ITEMS_PER_PAGE).toBe(20);
	});

	it('BCRYPT_ROUNDS is 10', () => {
		expect(BCRYPT_ROUNDS).toBe(10);
	});

	it('AUTH_COOKIE_NAME is auth-token', () => {
		expect(AUTH_COOKIE_NAME).toBe('auth-token');
	});
});
