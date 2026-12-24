import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { EASE_OUT_EXPO } from './MotionPrimitives';

interface PageHeaderProps {
  title: string;
  description?: string;
  breadcrumbs?: { label: string; href?: string }[];
  action?: React.ReactNode;
}

export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  description,
  breadcrumbs,
  action,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
      className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6 pb-4 border-b border-white/[0.08]"
    >
      <div>
        {breadcrumbs && breadcrumbs.length > 0 && (
          <nav
            className="flex items-center gap-2 text-xs text-slate-400 mb-2"
            aria-label="Breadcrumb"
          >
            {breadcrumbs.map((b, idx) => (
              <React.Fragment key={idx}>
                {idx > 0 && <span className="text-violet-400/50">/</span>}
                {b.href ? (
                  <Link to={b.href} className="hover:text-violet-300 transition-colors">
                    {b.label}
                  </Link>
                ) : (
                  <span className="text-violet-200 font-medium">{b.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gradient-cosmic font-display">
          {title}
        </h1>
        {description && (
          <p className="text-xs sm:text-sm text-slate-300/85 mt-1.5 max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>
      {action && <div className="shrink-0 flex items-center gap-2.5">{action}</div>}
    </motion.div>
  );
};
