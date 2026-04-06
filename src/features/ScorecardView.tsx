import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Button, Card, Badge } from '../components/ui';
import { 
  Trophy, 
  Target, 
  Zap, 
  CheckCircle2, 
  XCircle, 
  Share2, 
  ChevronRight,
  BrainCircuit,
  BarChart3,
  ArrowLeft
} from 'lucide-react';
import { Message, Scorecard } from '../types';
import { generateScorecard } from '../services/geminiService';
import { playSound } from '../lib/sounds';
import { cn } from '../lib/utils';

export const ScorecardView: React.FC<{ 
  isGuest: boolean; 
  history: Message[]; 
  onDone: () => void;
  onAuthRequired?: () => void;
}> = ({ isGuest, history, onDone, onAuthRequired }) => {
  const [scorecard, setScorecard] = useState<Scorecard | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await generateScorecard(history);
        setScorecard(res);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [history]);

  const handleFinish = () => {
    if (isGuest) {
      setIsAuthModalOpen(true);
      playSound('error');
    } else {
      onDone();
      playSound('success');
    }
  };

  if (loading) {
    return (
      <div className="h-full flex flex-col items-center justify-center p-8 text-center bg-white dark:bg-slate-950">
        <div className="relative w-24 h-24 mb-8">
          <motion.div 
            animate={{ rotate: 360 }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute inset-0 border-4 border-indigo-100 dark:border-indigo-900/20 border-t-indigo-600 rounded-full"
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <BrainCircuit size={32} className="text-indigo-600 dark:text-indigo-400" />
          </div>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2 tracking-tight">Analyzing Debate</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[240px]">Evaluating logic, evidence, and clarity of your arguments...</p>
      </div>
    );
  }

  if (!scorecard) return null;

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-y-auto scrollbar-hide pb-24">
      <div className="p-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Debate Scorecard</h1>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={() => playSound('click')}><Share2 size={20} /></Button>
          </div>
        </div>

        {/* Overall Score */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="relative w-32 h-32 flex items-center justify-center mb-4">
            <svg className="w-full h-full -rotate-90">
              <circle cx="64" cy="64" r="58" fill="none" className="stroke-slate-100 dark:stroke-slate-800" strokeWidth="8" />
              <motion.circle 
                cx="64" cy="64" r="58" fill="none" className="stroke-indigo-600 dark:stroke-indigo-400" strokeWidth="8" 
                strokeDasharray="364.4"
                initial={{ strokeDashoffset: 364.4 }}
                animate={{ strokeDashoffset: 364.4 - (364.4 * scorecard.truthAlignment / 100) }}
                transition={{ duration: 1.5, ease: "easeOut" }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-black text-slate-900 dark:text-white">{scorecard.truthAlignment}</span>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Truth Score</span>
            </div>
          </div>
          <p className="text-sm text-slate-500 dark:text-slate-400 px-4 leading-relaxed max-w-[320px]">
            {scorecard.explanation}
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Logic', value: scorecard.logic, color: 'text-indigo-600 dark:text-indigo-400', bg: 'bg-indigo-50 dark:bg-indigo-900/10' },
            { label: 'Evidence', value: scorecard.evidence, color: 'text-cyan-600 dark:text-cyan-400', bg: 'bg-cyan-50 dark:bg-cyan-900/10' },
            { label: 'Clarity', value: scorecard.clarity, color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-900/10' }
          ].map(m => (
            <div key={m.label} className={cn(m.bg, "p-3 rounded-2xl text-center border border-transparent hover:border-slate-200 dark:hover:border-slate-700 transition-colors")}>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{m.label}</p>
              <p className={`text-xl font-black ${m.color}`}>{m.value}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Strengths & Weaknesses */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 size={14} className="text-emerald-500" />
            Key Strengths
          </h3>
          <div className="space-y-2">
            {scorecard.strengths.map((s, i) => (
              <div key={i} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400 flex gap-3 shadow-sm">
                <span className="text-indigo-600 dark:text-indigo-400 font-black">0{i+1}</span>
                <p className="leading-relaxed">{s}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <XCircle size={14} className="text-rose-500" />
            Areas for Improvement
          </h3>
          <div className="space-y-2">
            {scorecard.weaknesses.map((w, i) => (
              <div key={i} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 text-sm text-slate-600 dark:text-slate-400 flex gap-3 shadow-sm">
                <span className="text-rose-500 font-black">0{i+1}</span>
                <p className="leading-relaxed">{w}</p>
              </div>
            ))}
          </div>
        </div>

        <Button size="lg" className="w-full py-6 rounded-2xl shadow-xl shadow-indigo-200 dark:shadow-none" onClick={handleFinish}>
          Finish & Share Debate
          <ChevronRight size={20} className="ml-2" />
        </Button>
      </div>

      <Modal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Sign In Required"
      >
        <div className="text-center space-y-6">
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-900/20 rounded-full flex items-center justify-center mx-auto">
            <CheckCircle2 size={40} className="text-indigo-600 dark:text-indigo-400" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Save Your Achievement</h3>
            <p className="text-sm text-slate-500">Sign in to save this scorecard to your profile and share it with the community.</p>
          </div>
          <div className="space-y-3">
            <Button className="w-full py-4" onClick={onAuthRequired}>Sign In / Register</Button>
            <Button variant="ghost" className="w-full py-4" onClick={() => setIsAuthModalOpen(false)}>Maybe Later</Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

import { Modal } from '../components/Modal';
