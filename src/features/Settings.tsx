import React from 'react';
import { motion } from 'motion/react';
import { Button, Card } from '../components/ui';
import { 
  ArrowLeft, 
  Moon, 
  Sun, 
  Monitor, 
  Bell, 
  Shield, 
  User, 
  LogOut,
  ChevronRight,
  Globe,
  Lock
} from 'lucide-react';
import { playSound } from '../lib/sounds';

import { cn } from '../lib/utils';

interface SettingsProps {
  onBack: () => void;
  onLogout: () => void;
  theme: 'light' | 'dark';
  onThemeChange: () => void;
}

export const Settings: React.FC<SettingsProps> = ({ 
  onBack, 
  onLogout, 
  theme, 
  onThemeChange
}) => {
  const [autoTheme, setAutoTheme] = React.useState(false);
  
  const handleToggleTheme = () => {
    if (autoTheme) setAutoTheme(false);
    onThemeChange();
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-y-auto scrollbar-hide">
      {/* Header */}
      <div className="p-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft size={20} /></Button>
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">Settings</h1>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Appearance Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Monitor size={14} />
            Appearance
          </h3>
          <Card className="p-4 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400">
                  <Monitor size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">Auto-detect System</p>
                  <p className="text-[10px] text-slate-400">Match your device theme</p>
                </div>
              </div>
              <button 
                onClick={() => { 
                  const nextAuto = !autoTheme;
                  setAutoTheme(nextAuto); 
                  playSound('click');
                  if (nextAuto) {
                    const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
                    if ((isDark && theme === 'light') || (!isDark && theme === 'dark')) {
                      onThemeChange();
                    }
                  }
                }}
                className={cn(
                  "w-12 h-6 rounded-full transition-all relative",
                  autoTheme ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-800"
                )}
              >
                <div className={cn(
                  "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                  autoTheme ? "left-7" : "left-1"
                )} />
              </button>
            </div>

            {!autoTheme && (
              <div className="flex items-center justify-between pt-6 border-t border-slate-50 dark:border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400">
                    {theme === 'light' ? <Sun size={20} /> : <Moon size={20} />}
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900 dark:text-white">Dark Mode</p>
                    <p className="text-[10px] text-slate-400">Switch between light and dark</p>
                  </div>
                </div>
                <button 
                  onClick={handleToggleTheme}
                  className={cn(
                    "w-12 h-6 rounded-full transition-all relative",
                    theme === 'dark' ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-800"
                  )}
                >
                  <div className={cn(
                    "absolute top-1 w-4 h-4 rounded-full bg-white transition-all",
                    theme === 'dark' ? "left-7" : "left-1"
                  )} />
                </button>
              </div>
            )}
          </Card>
        </div>

        {/* Account Section */}
        <div className="space-y-4">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <User size={14} />
            Account & Privacy
          </h3>
          <div className="space-y-2">
            {[
              { icon: <Bell size={18} />, label: 'Notifications', value: 'On' },
              { icon: <Shield size={18} />, label: 'Privacy Policy', value: null },
              { icon: <Lock size={18} />, label: 'Security', value: null },
              { icon: <Globe size={18} />, label: 'Language', value: 'English' }
            ].map(item => (
              <button 
                key={item.label} 
                onClick={() => playSound('click')}
                className="w-full p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400">
                    {item.icon}
                  </div>
                  <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{item.label}</span>
                </div>
                <div className="flex items-center gap-2">
                  {item.value && <span className="text-xs font-bold text-slate-400">{item.value}</span>}
                  <ChevronRight size={16} className="text-slate-300" />
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Danger Zone */}
        <div className="pt-8">
          <Button 
            variant="outline" 
            className="w-full py-4 rounded-2xl border-rose-100 text-rose-500 hover:bg-rose-50 dark:border-rose-900/30 dark:hover:bg-rose-900/10"
            onClick={onLogout}
          >
            <LogOut size={20} className="mr-2" />
            Sign Out
          </Button>
          <p className="text-center text-[10px] text-slate-400 mt-6 font-bold uppercase tracking-widest">Veritas v1.0.4</p>
        </div>
      </div>
    </div>
  );
};
