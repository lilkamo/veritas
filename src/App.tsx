import React, { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { Onboarding } from './features/Onboarding';
import { HomeFeed } from './features/HomeFeed';
import { DebateChat } from './features/DebateChat';
import { ScorecardView } from './features/ScorecardView';
import { Profile } from './features/Profile';
import { Auth } from './features/Auth';
import { Settings } from './features/Settings';
import { DebateDetail } from './features/DebateDetail';
import { Message, Post } from './types';
import { motion, AnimatePresence } from 'motion/react';
import { Home, MessageSquare, User, Bell } from 'lucide-react';
import { playSound } from './lib/sounds';

type Screen = 'onboarding' | 'auth' | 'feed' | 'debate' | 'scorecard' | 'profile' | 'settings' | 'debate-detail';

export default function App() {
  const [screen, setScreen] = useState<Screen>('onboarding');
  const [debateHistory, setDebateHistory] = useState<Message[]>([]);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isGuest, setIsGuest] = useState(false);
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);

  useEffect(() => {
    const savedTheme = localStorage.getItem('veritas-theme') as 'light' | 'dark';
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.classList.toggle('dark', savedTheme === 'dark');
    } else if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
      setTheme('dark');
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('veritas-theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === 'dark');
    playSound('click');
  };

  const handleScreenChange = (newScreen: Screen) => {
    setScreen(newScreen);
    playSound('pop');
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setIsGuest(false);
    setUser(null);
    handleScreenChange('auth');
    playSound('click');
  };

  const renderScreen = () => {
    switch (screen) {
      case 'onboarding':
        return <Onboarding onComplete={() => handleScreenChange('auth')} />;
      case 'auth':
        return (
          <Auth 
            onAuthSuccess={(userData) => { 
              if (userData.isGuest) {
                setIsGuest(true);
                setIsAuthenticated(true);
                setUser({ name: 'Guest User', email: '' });
              } else {
                setIsGuest(false);
                setIsAuthenticated(true);
                setUser(userData);
              }
              handleScreenChange('feed'); 
            }} 
          />
        );
      case 'feed':
        return (
          <HomeFeed 
            isGuest={isGuest}
            onStartDebate={() => handleScreenChange('debate')} 
            onPostClick={(post) => { setSelectedPost(post); handleScreenChange('debate-detail'); }}
            onAuthRequired={() => handleScreenChange('auth')}
          />
        );
      case 'debate':
        return (
          <DebateChat 
            isGuest={isGuest}
            onBack={() => handleScreenChange('feed')} 
            onFinish={(history) => {
              setDebateHistory(history);
              handleScreenChange('scorecard');
              playSound('success');
            }} 
            onAuthRequired={() => handleScreenChange('auth')}
          />
        );
      case 'scorecard':
        return (
          <ScorecardView 
            isGuest={isGuest}
            history={debateHistory} 
            onDone={() => handleScreenChange('feed')} 
            onAuthRequired={() => handleScreenChange('auth')}
          />
        );
      case 'profile':
        return (
          <Profile 
            user={user}
            isGuest={isGuest}
            onBack={() => handleScreenChange('feed')} 
            onSettings={() => handleScreenChange('settings')}
            onLogout={handleLogout}
            onHistory={() => {}}
            onBookmarks={() => {}}
            onCommunities={() => {}}
            onAuthRequired={() => handleScreenChange('auth')}
          />
        );
      case 'settings':
        return (
          <Settings 
            onBack={() => handleScreenChange('profile')} 
            onLogout={handleLogout}
            theme={theme}
            onThemeChange={toggleTheme}
          />
        );
      case 'debate-detail':
        return selectedPost ? (
          <DebateDetail 
            post={selectedPost} 
            isGuest={isGuest}
            onBack={() => handleScreenChange('feed')} 
            onAuthRequired={() => handleScreenChange('auth')}
          />
        ) : null;
      default:
        return <HomeFeed isGuest={isGuest} onStartDebate={() => handleScreenChange('debate')} onPostClick={(post) => { setSelectedPost(post); handleScreenChange('debate-detail'); }} onAuthRequired={() => handleScreenChange('auth')} />;
    }
  };

  const showNav = ['feed', 'profile', 'debate-detail'].includes(screen);

  return (
    <Layout theme={theme} toggleTheme={toggleTheme}>
      <div className="h-full flex flex-col">
        <div className="flex-1 relative overflow-hidden">
          <AnimatePresence mode="wait">
            <motion.div
              key={screen}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
              className="absolute inset-0"
            >
              {renderScreen()}
            </motion.div>
          </AnimatePresence>
        </div>

        {showNav && (
          <div className="h-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-8 flex items-center justify-between pb-4 shrink-0">
            {[
              { id: 'feed', icon: <Home size={24} />, label: 'Home' },
              { id: 'debate', icon: <MessageSquare size={24} />, label: 'Debate' },
              { id: 'notifications', icon: <Bell size={24} />, label: 'Alerts' },
              { id: 'profile', icon: <User size={24} />, label: 'Profile' }
            ].map(item => (
              <button 
                key={item.id}
                onClick={() => {
                  if (item.id === 'debate') handleScreenChange('debate');
                  else if (item.id !== 'notifications') handleScreenChange(item.id as Screen);
                }}
                className={`flex flex-col items-center gap-1 transition-all ${
                  (screen === item.id || (screen === 'debate-detail' && item.id === 'feed')) ? 'text-indigo-600 dark:text-indigo-400 scale-110' : 'text-slate-300 hover:text-slate-400'
                }`}
              >
                {item.icon}
                <span className="text-[10px] font-bold uppercase tracking-widest">{item.label}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
