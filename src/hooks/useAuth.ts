'use client';

import type { User } from '@/types/user';
import { useCallback, useEffect, useState } from 'react';

interface AuthState {
	user: User | null;
	loading: boolean;
}

export const AUTH_CHANGE_EVENT = 'auth-state-change';

export function useAuth() {
	const [state, setState] = useState<AuthState>({ user: null, loading: true });

	const fetchUser = useCallback(async () => {
		try {
			const res = await fetch('/api/auth/me');
			if (res.ok) {
				const data = await res.json();
				setState({ user: data.user, loading: false });
			} else {
				setState({ user: null, loading: false });
			}
		} catch {
			setState({ user: null, loading: false });
		}
	}, []);

	useEffect(() => {
		fetchUser();
	}, [fetchUser]);

	useEffect(() => {
		const handler = () => fetchUser();
		window.addEventListener(AUTH_CHANGE_EVENT, handler);
		return () => window.removeEventListener(AUTH_CHANGE_EVENT, handler);
	}, [fetchUser]);

	const logout = async () => {
		await fetch('/api/auth/logout', { method: 'POST' });
		setState({ user: null, loading: false });
	};

	return { ...state, logout, refetch: fetchUser };
}
