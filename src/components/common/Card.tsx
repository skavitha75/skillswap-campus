import React from 'react';
import { TiltCard } from './MotionPrimitives';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  hoverable?: boolean;
  tilt?: boolean;
  gradientBorder?: boolean;
  glowColor?: string;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  onClick,
  hoverable = false,
  tilt = false,
  gradientBorder = false,
  glowColor,
}) => {
  if (tilt) {
    return (
      <TiltCard
        onClick={onClick}
        glowColor={glowColor}
        enableGradientBorder={gradientBorder}
        className={`p-5 ${className}`}
      >
        {children}
      </TiltCard>
    );
  }

  return (
    <div
      onClick={onClick}
      className={`rounded-2xl p-5 ${
        hoverable || onClick
          ? 'glass-surface-interactive hover:-translate-y-0.5 cursor-pointer'
          : 'glass-surface'
      } ${gradientBorder ? 'animated-gradient-border' : ''} ${className}`}
    >
      {children}
    </div>
  );
};
