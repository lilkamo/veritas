import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sun, Moon, Battery, Wifi, Signal } from 'lucide-react';
import { cn } from '../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, theme, toggleTheme }) => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  return (
    <div className={cn(
      "min-h-screen transition-colors duration-300 flex items-center justify-center",
      theme === 'dark' ? 'dark bg-slate-950' : 'bg-slate-100'
    )}>
      {/* Desktop Wrapper */}
      <div className={cn(
        "relative w-full h-screen overflow-hidden flex flex-col transition-colors duration-300",
        !isMobile ? "max-w-[440px] max-h-[900px] rounded-[3rem] shadow-2xl border-[8px] border-slate-900 bg-background" : "bg-background"
      )}>
        {/* Notch (Desktop Only) */}
        {!isMobile && (
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-slate-900 rounded-b-2xl z-50 flex items-center justify-center">
            <div className="w-12 h-1 bg-slate-800 rounded-full" />
          </div>
        )}

        {/* Content Area */}
        <main className="flex-1 overflow-hidden relative flex flex-col bg-background">
          {children}
        </main>

        {/* Home Indicator (Desktop Only) */}
        {!isMobile && (
          <div className="h-8 flex items-center justify-center shrink-0 bg-background">
            <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};
