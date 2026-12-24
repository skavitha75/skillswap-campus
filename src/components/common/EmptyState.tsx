import React from 'react';
import { motion } from 'motion/react';
import { Button } from './Button';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
      className={`flex flex-col items-center justify-center text-center p-10 glass-surface border-dashed border-violet-400/25 rounded-2xl ${className}`}
    >
      {icon && (
        <div className="w-12 h-12 flex items-center justify-center rounded-2xl bg-violet-500/15 text-violet-300 mb-3.5 border border-violet-400/25 shadow-[0_0_24px_-6px_rgba(139,92,246,0.5)]">
          {icon}
        </div>
      )}
      <h3 className="text-sm font-bold text-white font-display">{title}</h3>
      <p className="text-xs text-slate-400 max-w-sm mt-1.5 mb-5 leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button size="sm" variant="primary" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </motion.div>
  );
};
