import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { ArrowLeft, Compass } from 'lucide-react';
import { FloatingIcon, MagneticButton } from '../components/common/MotionPrimitives';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[65vh] flex flex-col items-center justify-center text-center px-4">
      <FloatingIcon distance={10} duration={4.8}>
        <div className="w-20 h-20 rounded-3xl glass-surface-strong animated-gradient-border flex items-center justify-center text-sky-300 mb-6 shadow-[0_0_40px_-8px_rgba(99,102,241,0.65)]">
          <Compass className="w-9 h-9" />
        </div>
      </FloatingIcon>
      <span className="font-mono text-xs font-semibold text-violet-300 tracking-wider">
        404 Not Found
      </span>
      <h1 className="text-3xl font-bold text-gradient-cosmic font-display mt-2 mb-2">
        Campus Page Not Found
      </h1>
      <p className="text-sm text-slate-400 max-w-sm mb-7 leading-relaxed">
        The project, member profile, or workspace page you were looking for doesn't exist or has moved.
      </p>
      <MagneticButton>
        <Link to="/dashboard">
          <Button size="md" icon={<ArrowLeft className="w-4 h-4" />}>
            Return to Dashboard
          </Button>
        </Link>
      </MagneticButton>
    </div>
  );
};
