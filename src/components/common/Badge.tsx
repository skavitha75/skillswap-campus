import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'slate' | 'cyan' | 'purple' | 'pink';
  size?: 'sm' | 'md';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'purple',
  size = 'sm',
  className = '',
}) => {
  const variantStyles = {
    indigo: 'bg-indigo-500/15 text-indigo-200 border-indigo-400/25',
    emerald: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/25',
    amber: 'bg-amber-500/15 text-amber-200 border-amber-400/25',
    rose: 'bg-rose-500/15 text-rose-200 border-rose-400/25',
    cyan: 'bg-cyan-500/15 text-cyan-200 border-cyan-400/25',
    slate: 'bg-white/[0.06] text-slate-300 border-white/15',
    purple: 'bg-violet-500/15 text-violet-200 border-violet-400/25',
    pink: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/25',
  };

  const sizeStyles = {
    sm: 'text-2xs px-2 py-0.5 rounded-md font-medium',
    md: 'text-xs font-medium px-2.5 py-1 rounded-lg',
  };

  return (
    <span
      className={`inline-flex items-center border whitespace-nowrap shrink-0 transition-colors ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
};
