import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98]';

  const variants = {
    primary: 'bg-medic-600 hover:bg-medic-700 text-white shadow-xs hover:shadow focus:ring-medic-500 dark:bg-medic-500 dark:hover:bg-medic-600',
    secondary: 'bg-[#EEECE6] hover:bg-[#E4E1DB] text-[#353535] dark:bg-slate-800 dark:hover:bg-slate-700 dark:text-slate-100 focus:ring-slate-400',
    outline: 'border border-[#E4E1DB] dark:border-slate-700 bg-[#FCFBF8] dark:bg-slate-800/80 hover:bg-[#EEECE6] dark:hover:bg-slate-700 text-[#353535] dark:text-slate-200 focus:ring-slate-400',
    danger: 'bg-rose-600 hover:bg-rose-700 text-white shadow-xs focus:ring-rose-500 dark:bg-rose-500 dark:hover:bg-rose-600',
    ghost: 'hover:bg-[#EEECE6] dark:hover:bg-slate-800 text-[#77746E] dark:text-slate-300 hover:text-[#353535] dark:hover:text-slate-100 focus:ring-slate-400'
  };

  const sizes = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2.5 gap-2',
    lg: 'text-base px-6 py-3.5 gap-2.5'
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
