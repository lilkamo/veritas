import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Battery, Wifi, Signal } from 'lucide-react';

interface MobileFrameProps {
  children: React.ReactNode;
}

export const MobileFrame: React.FC<MobileFrameProps> = ({ children }) => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-slate-100 p-4 font-sans">
      <div className="relative w-full max-w-[400px] h-[844px] bg-slate-50 rounded-[3rem] shadow-2xl overflow-hidden border-[8px] border-slate-900 flex flex-col">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-7 bg-slate-900 rounded-b-2xl z-50 flex items-center justify-center">
          <div className="w-12 h-1 bg-slate-800 rounded-full" />
        </div>
        
        {/* Status Bar */}
        <div className="h-12 px-8 flex items-center justify-between text-slate-900 text-xs font-semibold z-40">
          <span>9:41</span>
          <div className="flex items-center gap-1.5">
            <Signal size={14} />
            <Wifi size={14} />
            <Battery size={14} />
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto relative bg-slate-50 scrollbar-hide">
          {children}
        </div>

        {/* Home Indicator */}
        <div className="h-8 flex items-center justify-center bg-transparent">
          <div className="w-32 h-1 bg-slate-300 rounded-full" />
        </div>
      </div>
    </div>
  );
};
