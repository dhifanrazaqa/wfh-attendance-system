import type { ReactNode } from 'react';

interface BadgeProps {
  color?: 'green' | 'red' | 'blue' | 'amber' | 'gray';
  children: ReactNode;
}

const colorStyles: Record<NonNullable<BadgeProps['color']>, string> = {
  green: 'bg-emerald-100 text-emerald-700',
  red: 'bg-red-100 text-red-700',
  blue: 'bg-blue-100 text-blue-700',
  amber: 'bg-amber-100 text-amber-700',
  gray: 'bg-slate-100 text-slate-700',
};

export function Badge({ color = 'gray', children }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${colorStyles[color]}`}
    >
      {children}
    </span>
  );
}
