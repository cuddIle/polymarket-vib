'use client';

import { notifications } from '@mantine/notifications';
import { useEffect } from 'react';

export function DailyBonusNotification({ awarded }: { awarded: boolean }) {
	useEffect(() => {
		if (awarded) {
			notifications.show({
				title: 'Daily Bonus!',
				message: 'You received 10 coins for logging in today!',
				color: 'yellow',
				autoClose: 5000,
			});
		}
	}, [awarded]);

	return null;
}
