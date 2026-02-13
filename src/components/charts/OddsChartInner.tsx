'use client';

import {
	CartesianGrid,
	Legend,
	Line,
	LineChart,
	ResponsiveContainer,
	Tooltip,
	XAxis,
	YAxis,
} from 'recharts';

const LINE_COLORS = ['#3b82f6', '#ef4444', '#22c55e', '#a78bfa', '#fb923c', '#22d3ee'];

interface OddsChartInnerProps {
	data: Array<Record<string, string | number>>;
	optionNames: string[];
}

export default function OddsChartInner({ data, optionNames }: OddsChartInnerProps) {
	return (
		<ResponsiveContainer width="100%" height={300}>
			<LineChart data={data}>
				<CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
				<XAxis dataKey="time" stroke="#64748b" tick={{ fill: '#64748b', fontSize: 12 }} />
				<YAxis
					domain={[0, 100]}
					stroke="#64748b"
					tick={{ fill: '#64748b', fontSize: 12 }}
					tickFormatter={(v: number) => `${v}%`}
				/>
				<Tooltip
					contentStyle={{
						backgroundColor: '#131a2a',
						border: '1px solid #1e293b',
						borderRadius: 8,
					}}
					labelStyle={{ color: '#94a3b8' }}
					formatter={(value: number) => [`${value.toFixed(1)}%`]}
				/>
				<Legend wrapperStyle={{ color: '#94a3b8' }} />
				{optionNames.map((name, i) => (
					<Line
						key={name}
						type="monotone"
						dataKey={name}
						stroke={LINE_COLORS[i % LINE_COLORS.length]}
						strokeWidth={2}
						dot={false}
						activeDot={{ r: 4 }}
					/>
				))}
			</LineChart>
		</ResponsiveContainer>
	);
}
