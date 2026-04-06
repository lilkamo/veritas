import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, Badge, Button } from '../components/ui';
import { Modal } from '../components/Modal';
import { 
  Search, 
  TrendingUp, 
  Filter, 
  MessageSquare, 
  Heart, 
  Share2, 
  Bookmark, 
  X,
  CheckCircle2
} from 'lucide-react';
import { Debate } from '../types';
import { cn } from '../lib/utils';
import { playSound } from '../lib/sounds';

const MOCK_DEBATES: Debate[] = [
  {
    id: '1',
    topic: 'Universal Basic Income',
    summary: 'A deep dive into the economic feasibility and social impact of UBI.',
    outcome: 'Strong evidence found',
    user: { name: 'Alex Chen', avatar: 'https://i.pravatar.cc/150?u=alex' },
    messages: []
  },
  {
    id: '2',
    topic: 'Nuclear Energy vs Renewables',
    summary: 'Evaluating the carbon footprint and safety of modern nuclear reactors.',
    outcome: 'User challenged',
    user: { name: 'Sarah Miller', avatar: 'https://i.pravatar.cc/150?u=sarah' },
    messages: []
  },
  {
    id: '3',
    topic: 'AI Consciousness',
    summary: 'Exploring the philosophical implications of large language models.',
    outcome: 'Inconclusive',
    user: { name: 'Marcus Thorne', avatar: 'https://i.pravatar.cc/150?u=marcus' },
    messages: []
  },
  {
    id: '4',
    topic: 'Space Exploration Funding',
    summary: 'Should we prioritize Mars missions or Earth climate solutions?',
    outcome: 'Strong evidence found',
    user: { name: 'Dr. Elena Vance', avatar: 'https://i.pravatar.cc/150?u=elena' },
    messages: []
  }
];

const TOPICS = ['For You', 'Politics', 'Science', 'Ethics', 'Tech', 'Environment'];

export const HomeFeed: React.FC<{ 
  isGuest: boolean; 
  onStartDebate: () => void; 
  onPostClick: (debate: Debate) => void;
  onAuthRequired: () => void;
}> = ({ isGuest, onStartDebate, onPostClick, onAuthRequired }) => {
  const [activeTopic, setActiveTopic] = useState('For You');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [likedDebates, setLikedDebates] = useState<Set<string>>(new Set());
  const [bookmarkedDebates, setBookmarkedDebates] = useState<Set<string>>(new Set());

  const filteredDebates = useMemo(() => {
    return MOCK_DEBATES.filter(debate => {
      const matchesSearch = debate.topic.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           debate.summary.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesTopic = activeTopic === 'For You' || debate.topic.toLowerCase().includes(activeTopic.toLowerCase());
      return matchesSearch && (activeTopic === 'For You' ? true : matchesTopic);
    });
  }, [searchQuery, activeTopic]);

  const checkAuth = (action: () => void) => {
    if (isGuest) {
      setIsAuthModalOpen(true);
      playSound('error');
    } else {
      action();
    }
  };

  const toggleLike = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    checkAuth(() => {
      const newLiked = new Set(likedDebates);
      if (newLiked.has(id)) newLiked.delete(id);
      else {
        newLiked.add(id);
        playSound('success');
      }
      setLikedDebates(newLiked);
    });
  };

  const toggleBookmark = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    checkAuth(() => {
      const newBookmarked = new Set(bookmarkedDebates);
      if (newBookmarked.has(id)) newBookmarked.delete(id);
      else {
        newBookmarked.add(id);
        playSound('pop');
      }
      setBookmarkedDebates(newBookmarked);
    });
  };

  const handleShare = (debate: Debate, e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('click');
    if (navigator.share) {
      navigator.share({
        title: debate.topic,
        text: debate.summary,
        url: window.location.href,
      }).catch(console.error);
    } else {
      // Fallback
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950">
      {/* Header */}
      <div className="p-6 pb-2 bg-white dark:bg-slate-900 sticky top-0 z-10 border-b border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
              <span className="text-xl font-black text-white italic">V</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">Veritas</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="ghost" size="icon" onClick={() => { setIsSearchOpen(true); playSound('click'); }}>
              <Search size={20} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => { setIsFilterOpen(true); playSound('click'); }}>
              <Filter size={20} />
            </Button>
          </div>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
          {TOPICS.map((topic) => (
            <button 
              key={topic} 
              onClick={() => { setActiveTopic(topic); playSound('click'); }}
              className={`text-sm font-semibold whitespace-nowrap pb-2 border-b-2 transition-all ${
                activeTopic === topic 
                  ? 'text-indigo-600 border-indigo-600 dark:text-indigo-400 dark:border-indigo-400' 
                  : 'text-slate-400 border-transparent hover:text-slate-600 dark:hover:text-slate-300'
              }`}
            >
              {topic}
            </button>
          ))}
        </div>
      </div>

      {/* Feed Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        <div className="flex items-center gap-2 text-slate-400 text-[10px] font-bold uppercase tracking-widest mb-2">
          <TrendingUp size={14} />
          Trending Discussions
        </div>
        
        {filteredDebates.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <Search size={24} className="text-slate-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">No debates found</h3>
            <p className="text-sm text-slate-500">Try adjusting your search or filters.</p>
          </div>
        ) : (
          filteredDebates.map((debate, i) => (
            <motion.div
              key={debate.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => { onPostClick(debate); playSound('click'); }}
              className="cursor-pointer"
            >
              <Card className="p-4 hover:border-indigo-200 dark:hover:border-indigo-800 transition-all active:scale-[0.98]">
                <div className="flex items-center gap-3 mb-3">
                  <img src={debate.user.avatar} className="w-8 h-8 rounded-full bg-slate-200" referrerPolicy="no-referrer" />
                  <div className="flex-1">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">{debate.user.name}</h3>
                    <p className="text-[10px] text-slate-400">2 hours ago</p>
                  </div>
                  <Badge variant={debate.outcome === 'Strong evidence found' ? 'success' : 'info'}>
                    {debate.outcome}
                  </Badge>
                </div>
                
                <h2 className="text-lg font-bold text-slate-900 dark:text-white mb-2 leading-tight">
                  {debate.topic}
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                  {debate.summary}
                </p>

                <div className="flex items-center justify-between pt-4 border-t border-slate-50 dark:border-slate-800">
                  <div className="flex gap-4">
                    <button 
                      onClick={(e) => toggleLike(debate.id, e)}
                      className={cn(
                        "flex items-center gap-1.5 transition-colors",
                        likedDebates.has(debate.id) ? "text-rose-500" : "text-slate-400 hover:text-rose-500"
                      )}
                    >
                      <Heart size={18} fill={likedDebates.has(debate.id) ? 'currentColor' : 'none'} />
                      <span className="text-xs font-bold">{likedDebates.has(debate.id) ? '1.3k' : '1.2k'}</span>
                    </button>
                    <button className="flex items-center gap-1.5 text-slate-400 hover:text-indigo-500 transition-colors">
                      <MessageSquare size={18} />
                      <span className="text-xs font-bold">84</span>
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={(e) => toggleBookmark(debate.id, e)}
                      className={cn(
                        "p-2 rounded-xl transition-colors",
                        bookmarkedDebates.has(debate.id) ? "text-indigo-600 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-900/20" : "text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
                      )}
                    >
                      <Bookmark size={18} fill={bookmarkedDebates.has(debate.id) ? 'currentColor' : 'none'} />
                    </button>
                    <button 
                      onClick={(e) => handleShare(debate, e)}
                      className="p-2 rounded-xl text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
                    >
                      <Share2 size={18} />
                    </button>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))
        )}
      </div>

      {/* Modals */}
      <Modal 
        isOpen={isSearchOpen} 
        onClose={() => setIsSearchOpen(false)} 
        title="Search Debates"
      >
        <div className="space-y-6">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
            <input 
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search topics, users, or claims..."
              className="w-full pl-12 pr-4 py-4 bg-slate-50 dark:bg-slate-800 rounded-2xl border-none outline-none text-slate-900 dark:text-white"
            />
          </div>
          <div className="space-y-2">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest px-2">Recent Searches</p>
            {['Climate Change', 'Universal Basic Income', 'AI Ethics'].map(s => (
              <button 
                key={s} 
                onClick={() => { setSearchQuery(s); setIsSearchOpen(false); }}
                className="w-full p-4 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-colors"
              >
                <span className="text-sm text-slate-600 dark:text-slate-300">{s}</span>
                <ChevronRight size={16} className="text-slate-300" />
              </button>
            ))}
          </div>
        </div>
      </Modal>

      <Modal 
        isOpen={isFilterOpen} 
        onClose={() => setIsFilterOpen(false)} 
        title="Filter Debates"
      >
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Sort By</p>
            <div className="grid grid-cols-2 gap-3">
              {['Most Recent', 'Highest Accuracy', 'Trending', 'Most Discussed'].map(f => (
                <Button key={f} variant={f === 'Most Recent' ? 'primary' : 'outline'} className="justify-start">
                  {f}
                </Button>
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <p className="text-sm font-bold text-slate-900 dark:text-white">Outcome</p>
            <div className="flex flex-wrap gap-2">
              {['Verified', 'Challenged', 'Inconclusive', 'Debunked'].map(o => (
                <Badge key={o} variant="default" className="px-4 py-2 cursor-pointer hover:bg-indigo-50 dark:hover:bg-indigo-900/30">
                  {o}
                </Badge>
              ))}
            </div>
          </div>
          <Button className="w-full py-4" onClick={() => setIsFilterOpen(false)}>Apply Filters</Button>
        </div>
      </Modal>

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
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Join the Discussion</h3>
            <p className="text-sm text-slate-500">Sign in or create an account to post, comment, like, and bookmark debates.</p>
          </div>
          <div className="space-y-3">
            <Button className="w-full py-4" onClick={onAuthRequired}>Sign In / Register</Button>
            <Button variant="ghost" className="w-full py-4" onClick={() => setIsAuthModalOpen(false)}>Maybe Later</Button>
          </div>
        </div>
      </Modal>

      {/* Floating Action Button */}
      <div className="absolute bottom-12 right-8 z-20">
        <Button 
          size="lg" 
          className="rounded-full h-14 w-14 shadow-xl shadow-indigo-200 dark:shadow-indigo-900/40"
          onClick={() => checkAuth(onStartDebate)}
        >
          <MessageSquare size={24} />
        </Button>
      </div>
    </div>
  );
};

const ChevronRight = ({ size, className }: { size: number, className: string }) => (
  <svg width={size} height={size} className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
);
