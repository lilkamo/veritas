import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '../components/ui';
import { ShieldCheck, MessageSquareQuote, Globe, ChevronRight } from 'lucide-react';

const slides = [
  {
    title: "Debate Ideas",
    description: "Challenge your perspective with our neutral, fact-based AI partner.",
    icon: <MessageSquareQuote size={64} className="text-indigo-600" />,
    color: "bg-indigo-50"
  },
  {
    title: "Discover Truth",
    description: "Real-time fact-checking and source verification for every claim.",
    icon: <ShieldCheck size={64} className="text-cyan-500" />,
    color: "bg-cyan-50"
  },
  {
    title: "Join the Discussion",
    description: "Share your debates and join a global community focused on logic and evidence.",
    icon: <Globe size={64} className="text-emerald-500" />,
    color: "bg-emerald-50"
  }
];

export const Onboarding: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [current, setCurrent] = useState(0);

  const next = () => {
    if (current === slides.length - 1) {
      onComplete();
    } else {
      setCurrent(current + 1);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white">
      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="flex-1 flex flex-col items-center justify-center p-8 text-center"
        >
          <div className={`w-48 h-48 rounded-full ${slides[current].color} flex items-center justify-center mb-12`}>
            {slides[current].icon}
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">
            {slides[current].title}
          </h1>
          <p className="text-slate-500 text-lg leading-relaxed px-4">
            {slides[current].description}
          </p>
        </motion.div>
      </AnimatePresence>

      <div className="p-8 flex flex-col gap-6">
        <div className="flex justify-center gap-2">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`h-1.5 rounded-full transition-all duration-300 ${i === current ? 'w-8 bg-indigo-600' : 'w-2 bg-slate-200'}`} 
            />
          ))}
        </div>
        <Button size="lg" onClick={next} className="w-full">
          {current === slides.length - 1 ? "Get Started" : "Next"}
          <ChevronRight size={20} className="ml-2" />
        </Button>
      </div>
    </div>
  );
};
