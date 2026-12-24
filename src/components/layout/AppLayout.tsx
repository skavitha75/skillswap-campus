import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { CosmicWaveBackground } from './CosmicWaveBackground';
import { PageTransition } from '../common/MotionPrimitives';

export const AppLayout: React.FC = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen relative flex flex-col antialiased selection:bg-violet-500/40 selection:text-white overflow-x-hidden bg-[#06040f]">
      {/* 1. Interactive midnight cosmic gradient & 3D glass background */}
      <CosmicWaveBackground />

      {/* 2. Obsidian Glass Sidebar with animated layoutId indicator */}
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {/* 3. Main Viewport */}
      <div className="relative z-10 flex-1 flex flex-col lg:pl-68 transition-all duration-300">
        <div className="p-4 sm:p-6 lg:p-8 max-w-[1360px] w-full mx-auto space-y-6">
          {/* Floating Midnight Glass Top Navbar */}
          <Navbar
            isSidebarOpen={isSidebarOpen}
            onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
          />

          {/* Smooth animated route transitions */}
          <main className="w-full min-h-[calc(100vh-10rem)]">
            <AnimatePresence mode="wait" initial={false}>
              <PageTransition key={location.pathname}>
                <Outlet />
              </PageTransition>
            </AnimatePresence>
          </main>
        </div>
      </div>
    </div>
  );
};
