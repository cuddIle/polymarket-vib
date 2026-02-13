export interface User {
	id: number;
	username: string;
	coins: number;
	isAdmin: boolean;
	lastLoginDate: string | null;
	createdAt: string;
}

export interface SessionPayload {
	userId: number;
	username: string;
	isAdmin: boolean;
}

export interface LoginRequest {
	username: string;
	password: string;
}

export interface RegisterRequest {
	username: string;
	password: string;
}

export interface AuthResponse {
	user: User;
	dailyBonusAwarded: boolean;
}
