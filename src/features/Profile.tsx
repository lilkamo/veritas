import React, { useState } from 'react';
import { 
  Settings as SettingsIcon, 
  Edit3, 
  ChevronRight, 
  History, 
  Bookmark, 
  Users, 
  Award, 
  TrendingUp, 
  CheckCircle2,
  Info,
  LogOut,
  User,
  ArrowLeft,
  Trophy,
  Camera,
  Check
} from 'lucide-react';
import { Button, Card, Badge } from '../components/ui';
import { Modal } from '../components/Modal';
import { playSound } from '../lib/sounds';
import { cn } from '../lib/utils';

interface ProfileProps {
  user: { name: string; email: string; nickname?: string } | null;
  isGuest: boolean;
  onSettings: () => void;
  onLogout: () => void;
  onHistory: () => void;
  onBookmarks: () => void;
  onCommunities: () => void;
  onBack: () => void;
  onAuthRequired: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ 
  user,
  isGuest,
  onSettings, 
  onLogout, 
  onHistory, 
  onBookmarks, 
  onCommunities,
  onBack,
  onAuthRequired
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.nickname || user?.name || 'User');
  const [bio, setBio] = useState(isGuest ? 'Sign in to set your bio and start seeking truth through evidence-based discussion.' : 'Philosophy student & tech enthusiast. Seeking truth through evidence-based discussion.');
  const [showAccuracyInfo, setShowAccuracyInfo] = useState(false);

  const stats = [
    { label: 'Debates', value: isGuest ? '0' : '42', icon: <History size={16} /> },
    { label: 'Accuracy', value: isGuest ? '--' : '94%', icon: <CheckCircle2 size={16} />, highlight: true },
    { label: 'Followers', value: isGuest ? '0' : '1.2k', icon: <Users size={16} /> },
  ];

  const menuItems = [
    { icon: <History size={20} />, label: 'Debate History', count: isGuest ? '0' : '42', onClick: onHistory },
    { icon: <Bookmark size={20} />, label: 'Saved Arguments', count: isGuest ? '0' : '12', onClick: onBookmarks },
    { icon: <Users size={20} />, label: 'Communities', count: isGuest ? '0' : '5', onClick: onCommunities },
    { icon: <Award size={20} />, label: 'Achievements', count: isGuest ? '0' : '8', onClick: () => {} },
  ];

  const handleSave = () => {
    setIsEditing(false);
    playSound('success');
  };

  const checkAuth = (action: () => void) => {
    if (isGuest) {
      playSound('error');
      onAuthRequired();
    } else {
      action();
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-y-auto scrollbar-hide pb-24">
      {/* Header */}
      <div className="p-6 bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
        <div className="flex justify-between items-start mb-6">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft size={20} /></Button>
            <div className="relative">
              <div className="w-20 h-20 rounded-3xl bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center border-4 border-white dark:border-slate-800 shadow-sm overflow-hidden">
                <User size={40} className="text-indigo-600 dark:text-indigo-400" />
              </div>
              {!isGuest && (
                <button 
                  onClick={() => { setIsEditing(true); playSound('click'); }}
                  className="absolute -bottom-1 -right-1 p-2 bg-indigo-600 text-white rounded-xl shadow-lg hover:scale-110 transition-transform"
                >
                  <Edit3 size={14} />
                </button>
              )}
            </div>
          </div>
          <Button variant="ghost" size="icon" onClick={onSettings}><SettingsIcon size={24} /></Button>
        </div>

        {isEditing ? (
          <div className="space-y-4">
            <input 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="text-2xl font-bold bg-slate-50 dark:bg-slate-800 w-full px-3 py-2 rounded-xl border-none outline-none text-slate-900 dark:text-white"
              autoFocus
            />
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="text-sm text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800 w-full px-3 py-2 rounded-xl border-none outline-none min-h-[80px]"
            />
            <div className="flex gap-2">
              <Button onClick={handleSave} className="flex-1">Save Changes</Button>
              <Button variant="outline" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
              {isGuest ? 'Guest User' : name}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed max-w-[300px]">{bio}</p>
            {isGuest && (
              <Button size="sm" variant="outline" className="mt-2" onClick={onAuthRequired}>
                Sign In to Edit Profile
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="p-6 grid grid-cols-3 gap-4">
        {stats.map((stat) => (
          <Card 
            key={stat.label} 
            className={cn(
              "p-4 flex flex-col items-center text-center gap-1 transition-all cursor-pointer relative overflow-hidden",
              stat.highlight ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40" : "bg-white dark:bg-slate-900"
            )}
            onClick={() => {
              if (stat.label === 'Accuracy') {
                if (isGuest) onAuthRequired();
                else setShowAccuracyInfo(true);
              }
            }}
          >
            <div className={cn("mb-1", stat.highlight ? "text-indigo-200" : "text-slate-400")}>
              {stat.icon}
            </div>
            <span className="text-lg font-black tracking-tight">{stat.value}</span>
            <span className={cn("text-[10px] font-bold uppercase tracking-widest", stat.highlight ? "text-indigo-100" : "text-slate-400")}>
              {stat.label}
            </span>
            {stat.label === 'Accuracy' && <Info size={10} className="absolute top-1 right-1 opacity-50" />}
          </Card>
        ))}
      </div>

      {/* Menu Sections */}
      <div className="px-6 space-y-6">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <button 
              key={item.label}
              onClick={() => { 
                if (isGuest) onAuthRequired();
                else { item.onClick(); playSound('click'); }
              }}
              className="w-full p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {item.icon}
                </div>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">{item.label}</span>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="default">{item.count}</Badge>
                <ChevronRight size={16} className="text-slate-300" />
              </div>
            </button>
          ))}
        </div>

        <Button 
          variant="outline" 
          className="w-full py-4 rounded-2xl border-rose-100 text-rose-500 hover:bg-rose-50 dark:border-rose-900/30 dark:hover:bg-rose-900/10"
          onClick={onLogout}
        >
          <LogOut size={20} className="mr-2" />
          {isGuest ? 'Exit Guest Mode' : 'Sign Out'}
        </Button>
      </div>

      {/* Accuracy Info Modal */}
      <Modal 
        isOpen={showAccuracyInfo} 
        onClose={() => setShowAccuracyInfo(false)}
        title="Accuracy Insights"
      >
        <div className="space-y-6">
          <div className="p-6 bg-indigo-600 rounded-3xl text-white text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={32} />
            </div>
            <h3 className="text-3xl font-black mb-1">94%</h3>
            <p className="text-indigo-100 text-xs font-bold uppercase tracking-widest">Truth Alignment Score</p>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl text-emerald-600 dark:text-emerald-400 shrink-0">
                <TrendingUp size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Evidence-Based Logic</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                  Your arguments consistently use verifiable facts and high-quality sources.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <div className="p-2 bg-amber-50 dark:bg-amber-900/20 rounded-xl text-amber-600 dark:text-amber-400 shrink-0">
                <Award size={20} />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">Fallacy Detection</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-1">
                  You successfully avoided 85% of common logical fallacies in your last 10 debates.
                </p>
              </div>
            </div>
          </div>

          <Button onClick={() => setShowAccuracyInfo(false)} className="w-full py-4 rounded-2xl">Got it</Button>
        </div>
      </Modal>
    </div>
  );
};
