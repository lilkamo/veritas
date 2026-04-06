import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Button, Card } from '../components/ui';
import { Mail, Lock, User, ArrowRight, Github } from 'lucide-react';
import { playSound } from '../lib/sounds';

interface AuthProps {
  onAuthSuccess: (user: any) => void;
}

export const Auth: React.FC<AuthProps> = ({ onAuthSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    playSound('success');
    onAuthSuccess({ name: name || nickname || 'User', email, nickname });
  };

  const handleGuest = () => {
    playSound('pop');
    onAuthSuccess({ isGuest: true });
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950 p-8 overflow-y-auto scrollbar-hide">
      <div className="flex-1 flex flex-col justify-center py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <div className="w-20 h-20 bg-indigo-600 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-xl shadow-indigo-200 dark:shadow-indigo-900/40">
            <span className="text-4xl font-black text-white italic">V</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
            {mode === 'login' ? 'Welcome Back' : 'Create Account'}
          </h1>
          <p className="text-slate-500 mt-2">Debate ideas. Discover truth.</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 outline-none focus:ring-2 ring-indigo-500 text-slate-900 dark:text-white transition-all"
                  required
                />
              </div>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="text"
                  placeholder="Nickname"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 outline-none focus:ring-2 ring-indigo-500 text-slate-900 dark:text-white transition-all"
                  required
                />
              </div>
            </>
          )}
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 outline-none focus:ring-2 ring-indigo-500 text-slate-900 dark:text-white transition-all"
              required
            />
          </div>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 outline-none focus:ring-2 ring-indigo-500 text-slate-900 dark:text-white transition-all"
              required
            />
          </div>

          <Button type="submit" size="lg" className="w-full py-4 rounded-2xl shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
            <ArrowRight size={20} className="ml-2" />
          </Button>
        </form>

        <div className="mt-8">
          <div className="relative flex items-center justify-center mb-8">
            <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100 dark:border-slate-800"></div></div>
            <span className="relative px-4 bg-white dark:bg-slate-950 text-xs font-bold text-slate-400 uppercase tracking-widest">Or continue with</span>
          </div>
          <div className="grid grid-cols-2 gap-4 mb-4">
            <Button variant="outline" className="py-4 rounded-2xl">
              <Github size={20} className="mr-2" />
              Github
            </Button>
            <Button variant="outline" className="py-4 rounded-2xl">
              <Github size={20} className="mr-2" />
              Google
            </Button>
          </div>
          <Button variant="ghost" className="w-full py-4 rounded-2xl text-slate-500 font-bold" onClick={handleGuest}>
            Continue as Guest
          </Button>
        </div>
      </div>

      <div className="mt-8 text-center">
        <button
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); playSound('click'); }}
          className="text-sm font-bold text-indigo-600 dark:text-indigo-400"
        >
          {mode === 'login' ? "Don't have an account? Sign Up" : "Already have an account? Sign In"}
        </button>
      </div>
    </div>
  );
};
