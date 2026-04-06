import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, Card, Badge } from '../components/ui';
import { 
  ArrowLeft, 
  Share2, 
  Heart, 
  MessageSquare, 
  Bookmark, 
  ShieldCheck, 
  Info,
  ChevronDown,
  ChevronUp,
  Send,
  User,
  MoreVertical
} from 'lucide-react';
import { Debate, Message } from '../types';
import { playSound } from '../lib/sounds';
import { cn } from '../lib/utils';

import { Modal } from '../components/Modal';
import { CheckCircle2 } from 'lucide-react';

interface DebateDetailProps {
  post: Debate;
  isGuest: boolean;
  onBack: () => void;
  onAuthRequired: () => void;
}

const MOCK_COMMENTS = [
  { id: '1', user: 'Liam J.', text: 'The AI made a great point about the economic multiplier effect.', likes: 12, time: '1h' },
  { id: '2', user: 'Sophia R.', text: 'I still think the social impact is underestimated here.', likes: 5, time: '45m' },
  { id: '3', user: 'Ethan W.', text: 'Check out the source from the IMF, it corroborates the AI claim.', likes: 8, time: '30m' }
];

export const DebateDetail: React.FC<DebateDetailProps> = ({ post, isGuest, onBack, onAuthRequired }) => {
  const [comment, setComment] = useState('');
  const [comments, setComments] = useState(MOCK_COMMENTS);
  const [showTranscript, setShowTranscript] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const checkAuth = (action: () => void) => {
    if (isGuest) {
      setIsAuthModalOpen(true);
      playSound('error');
    } else {
      action();
    }
  };

  const handleAddComment = () => {
    checkAuth(() => {
      if (!comment.trim()) return;
      const newComment = {
        id: Date.now().toString(),
        user: 'You',
        text: comment,
        likes: 0,
        time: 'Just now'
      };
      setComments([newComment, ...comments]);
      setComment('');
      playSound('send');
    });
  };

  const handleShare = () => {
    playSound('click');
    if (navigator.share) {
      navigator.share({
        title: post.topic,
        text: post.summary,
        url: window.location.href,
      }).catch(console.error);
    } else {
      alert('Link copied to clipboard!');
    }
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-950 overflow-y-auto scrollbar-hide">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-20">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft size={20} /></Button>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white">Debate Details</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" size="icon" onClick={handleShare}><Share2 size={20} /></Button>
          <Button variant="ghost" size="icon" onClick={() => playSound('click')}><MoreVertical size={20} /></Button>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Main Card */}
        <Card className="p-6 space-y-6">
          <div className="flex items-center gap-3">
            <img src={post.user.avatar} className="w-10 h-10 rounded-full bg-slate-200" referrerPolicy="no-referrer" />
            <div className="flex-1">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{post.user.name}</h3>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">Debate Outcome: {post.outcome}</p>
            </div>
            <Badge variant={post.outcome === 'Strong evidence found' ? 'success' : 'info'}>
              {post.outcome}
            </Badge>
          </div>

          <h1 className="text-2xl font-bold text-slate-900 dark:text-white leading-tight tracking-tight">
            {post.topic}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
            {post.summary}
          </p>

          <div className="flex items-center gap-4 pt-4 border-t border-slate-50 dark:border-slate-800">
            <button 
              onClick={() => checkAuth(() => { setLiked(!liked); playSound('click'); })}
              className={cn("flex items-center gap-1.5 transition-colors", liked ? "text-rose-500" : "text-slate-400")}
            >
              <Heart size={20} fill={liked ? 'currentColor' : 'none'} />
              <span className="text-xs font-bold">{liked ? '1.3k' : '1.2k'}</span>
            </button>
            <div className="flex items-center gap-1.5 text-slate-400">
              <MessageSquare size={20} />
              <span className="text-xs font-bold">{comments.length}</span>
            </div>
            <button 
              onClick={() => checkAuth(() => { setBookmarked(!bookmarked); playSound('pop'); })}
              className={cn("flex items-center gap-1.5 transition-colors ml-auto", bookmarked ? "text-indigo-600 dark:text-indigo-400" : "text-slate-400")}
            >
              <Bookmark size={20} fill={bookmarked ? 'currentColor' : 'none'} />
            </button>
          </div>
        </Card>

        {/* Transcript Toggle */}
        <div className="space-y-4">
          <button 
            onClick={() => { setShowTranscript(!showTranscript); playSound('pop'); }}
            className="w-full p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl text-indigo-600 dark:text-indigo-400">
                <ShieldCheck size={20} />
              </div>
              <span className="text-sm font-bold text-slate-700 dark:text-slate-300">View Full Transcript</span>
            </div>
            {showTranscript ? <ChevronUp size={20} className="text-slate-300" /> : <ChevronDown size={20} className="text-slate-300" />}
          </button>

          <AnimatePresence>
            {showTranscript && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden space-y-4"
              >
                {post.messages.length > 0 ? (
                  post.messages.map((msg, i) => (
                    <div key={i} className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed",
                      msg.role === 'user' ? "bg-indigo-50 dark:bg-indigo-900/10 text-slate-700 dark:text-slate-300 ml-8" : "bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 text-slate-800 dark:text-slate-200 mr-8"
                    )}>
                      <p className="text-[10px] font-bold uppercase tracking-widest mb-1 text-slate-400">{msg.role}</p>
                      {msg.content}
                    </div>
                  ))
                ) : (
                  <div className="p-8 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-400">Transcript is only available for completed AI debates.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Comments Section */}
        <div className="space-y-4 pb-24">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <MessageSquare size={14} />
            Community Discussion
          </h3>
          
          <div className="space-y-3">
            {comments.map(c => (
              <div key={c.id} className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                      <User size={12} className="text-slate-400" />
                    </div>
                    <span className="text-xs font-bold text-slate-900 dark:text-white">{c.user}</span>
                  </div>
                  <span className="text-[10px] text-slate-400">{c.time}</span>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{c.text}</p>
                <div className="flex items-center gap-4 mt-3 pt-3 border-t border-slate-50 dark:border-slate-800">
                  <button 
                    onClick={() => checkAuth(() => playSound('click'))}
                    className="flex items-center gap-1 text-[10px] font-bold text-slate-400"
                  >
                    <Heart size={12} />
                    {c.likes}
                  </button>
                  <button 
                    onClick={() => checkAuth(() => playSound('click'))}
                    className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400"
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Comment Input */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 z-30">
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <input 
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
            placeholder="Add a comment..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-800 dark:text-white px-2"
          />
          <Button 
            onClick={handleAddComment}
            disabled={!comment.trim()}
            size="icon" 
            className="h-10 w-10 rounded-xl"
          >
            <Send size={18} />
          </Button>
        </div>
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
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Join the Discussion</h3>
            <p className="text-sm text-slate-500">Sign in or create an account to post, comment, like, and bookmark debates.</p>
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
