import React from 'react';

export interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  className = ''
}) => {
  const variants = {
    default: 'bg-medic-100/70 text-medic-800 dark:bg-medic-950 dark:text-medic-300 border-medic-200/80 dark:border-medic-800',
    success: 'bg-emerald-100/70 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800',
    warning: 'bg-amber-100/70 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border-amber-200/80 dark:border-amber-800',
    danger: 'bg-rose-100/70 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border-rose-200/80 dark:border-rose-800',
    info: 'bg-sky-100/70 text-sky-800 dark:bg-sky-950 dark:text-sky-300 border-sky-200/80 dark:border-sky-800',
    neutral: 'bg-[#EEECE6] text-[#77746E] dark:bg-slate-800 dark:text-slate-300 border-[#E4E1DB] dark:border-slate-700'
  };

  const sizes = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1 font-medium'
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border ${variants[variant]} ${sizes[size]} ${className}`}
    >
      {children}
    </span>
  );
};
