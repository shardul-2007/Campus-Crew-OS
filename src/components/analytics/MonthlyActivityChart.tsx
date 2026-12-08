'use client';

import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid
} from 'recharts';

interface Props {
  data: Array<{
    month: string;
    target: number;
    completed: number;
    verified: number;
  }>;
}

export function MonthlyActivityChart({ data }: Props) {
  return (
    <div className="w-full h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
          <XAxis dataKey="month" stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke="var(--text-secondary)" fontSize={12} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border)',
              color: 'var(--text-main)',
              borderRadius: '8px',
              fontSize: '12px',
              boxShadow: '0 2px 8px rgba(0, 0, 0, 0.08)',
            }}
            cursor={{ fill: 'var(--bg-subtle)', opacity: 0.6 }}
          />
          <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px', color: 'var(--text-secondary)' }} />
          <Bar dataKey="target" name="Target" fill="#94A3B8" radius={[3, 3, 0, 0]} />
          <Bar dataKey="completed" name="Completed" fill="#3B82F6" radius={[3, 3, 0, 0]} />
          <Bar dataKey="verified" name="Verified" fill="#15803D" radius={[3, 3, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
