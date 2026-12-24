import React from 'react';
import { motion } from 'motion/react';
import { SPRING_SNAPPY } from './MotionPrimitives';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'gradient';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyles =
    'relative overflow-hidden inline-flex items-center justify-center font-semibold rounded-xl transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-400 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer';

  const variantStyles = {
    primary:
      'bg-gradient-to-r from-purple-600 via-violet-600 to-cyan-500 text-white border border-white/15 shadow-[0_10px_28px_-8px_rgba(124,58,237,0.65)] hover:shadow-[0_14px_34px_-8px_rgba(34,211,238,0.55)] hover:brightness-110 shimmer-overlay',
    gradient:
      'bg-gradient-to-r from-fuchsia-500 via-violet-600 to-cyan-400 text-white border border-white/15 shadow-[0_10px_28px_-8px_rgba(168,85,247,0.65)] hover:brightness-110 shimmer-overlay',
    secondary:
      'bg-violet-500/15 text-violet-100 border border-violet-400/25 hover:bg-violet-500/25 hover:border-violet-400/45',
    outline:
      'bg-white/[0.04] backdrop-blur-md text-slate-100 border border-white/15 hover:bg-white/[0.09] hover:border-violet-400/45',
    danger:
      'bg-gradient-to-r from-rose-600 to-pink-600 text-white border border-white/15 shadow-[0_10px_24px_-8px_rgba(225,29,72,0.55)] hover:brightness-110',
    ghost: 'text-slate-300 hover:text-white hover:bg-white/[0.07]',
  };

  const sizeStyles = {
    sm: 'text-xs px-3 py-1.5 gap-1.5',
    md: 'text-sm px-4 py-2 gap-2',
    lg: 'text-base px-5 py-2.5 gap-2.5',
  };

  return (
    <motion.button
      whileHover={disabled ? undefined : { scale: 1.015 }}
      whileTap={disabled ? undefined : { scale: 0.97 }}
      transition={SPRING_SNAPPY}
      className={`${baseStyles} ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
      disabled={disabled}
      {...(props as any)}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
    </motion.button>
  );
};
