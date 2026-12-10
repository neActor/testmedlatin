import React from 'react';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverEffect?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  hoverEffect = false,
  ...props
}) => {
  const hoverStyles = hoverEffect
    ? 'hover:border-medic-400 dark:hover:border-medic-600 hover:shadow-md transition-all duration-200 cursor-pointer'
    : '';

  return (
    <div
      className={`bg-[#FCFBF8] dark:bg-slate-900 border border-[#E4E1DB] dark:border-slate-800 rounded-2xl p-5 md:p-6 shadow-xs ${hoverStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};
