import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button, Card, Badge } from '../components/ui';
import { 
  Send, 
  Mic, 
  AlertCircle, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp, 
  ShieldCheck, 
  Info,
  ArrowLeft,
  MoreVertical,
  Zap,
  Flag,
  Share2,
  Trash2,
  Settings as SettingsIcon
} from 'lucide-react';
import { Message, FactCheck } from '../types';
import { generateDebateResponse } from '../services/geminiService';
import { playSound } from '../lib/sounds';
import { Modal } from '../components/Modal';
import { cn } from '../lib/utils';

import { CheckCircle2 } from 'lucide-react';

export const DebateChat: React.FC<{ 
  isGuest: boolean; 
  onBack: () => void; 
  onFinish: (history: Message[]) => void;
  onAuthRequired?: () => void;
}> = ({ isGuest, onBack, onFinish, onAuthRequired }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSources, setShowSources] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);
    playSound('send');

    try {
      const aiResponse = await generateDebateResponse(messages, input);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'ai',
        content: aiResponse.content,
        timestamp: Date.now(),
        confidence: aiResponse.confidence,
        factCheck: aiResponse.factCheck,
        fallacies: aiResponse.fallacies
      };
      setMessages(prev => [...prev, aiMsg]);
      playSound('pop');
    } catch (error) {
      console.error(error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleFinish = () => {
    if (isGuest) {
      setIsAuthModalOpen(true);
      playSound('error');
    } else {
      onFinish(messages);
    }
  };

  return (
    <div className="h-full flex flex-col bg-white dark:bg-slate-950">
      {/* Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={onBack}><ArrowLeft size={20} /></Button>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">Veritas AI</h2>
            <div className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Live Analysis</span>
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleFinish}>Finish</Button>
          <Button variant="ghost" size="icon" onClick={() => { setShowSettings(true); playSound('click'); }}><MoreVertical size={20} /></Button>
        </div>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-hide scroll-smooth">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-900/20 flex items-center justify-center mb-6">
              <Zap size={32} className="text-indigo-600 dark:text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Start a Debate</h3>
            <p className="text-sm text-slate-500">Choose a topic or type your argument to begin a fact-based discussion.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-100 dark:border-slate-800'
            }`}>
              {msg.content}
            </div>

            {msg.role === 'ai' && (
              <div className="mt-2 flex flex-col gap-2 w-full max-w-[90%]">
                {/* Confidence & Fallacies */}
                <div className="flex flex-wrap gap-2">
                  {msg.confidence && (
                    <Badge variant={msg.confidence === 'high' ? 'success' : 'warning'}>
                      {msg.confidence} Confidence
                    </Badge>
                  )}
                  {msg.fallacies?.map(f => (
                    <Badge key={f} variant="error">Fallacy: {f}</Badge>
                  ))}
                </div>

                {/* Fact Check Card */}
                {msg.factCheck && (
                  <Card className="p-3 border-l-4 border-l-cyan-500 bg-cyan-50/30 dark:bg-cyan-900/10">
                    <div className="flex items-start gap-2 mb-2">
                      <ShieldCheck size={16} className="text-cyan-600 dark:text-cyan-400 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-[11px] font-bold text-cyan-700 dark:text-cyan-400 uppercase tracking-wider mb-1">Fact Check</p>
                        <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">{msg.factCheck.claim}</p>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-3 leading-relaxed">
                      {msg.factCheck.evidence}
                    </p>
                    
                    <button 
                      onClick={() => { setShowSources(showSources === msg.id ? null : msg.id); playSound('click'); }}
                      className="flex items-center gap-1 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-widest"
                    >
                      {showSources === msg.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                      {msg.factCheck.sources.length} Sources
                    </button>

                    <AnimatePresence>
                      {showSources === msg.id && (
                        <motion.div 
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden mt-3 space-y-2"
                        >
                          {msg.factCheck.sources.map((s, idx) => (
                            <div key={idx} className="p-2 bg-white dark:bg-slate-800 rounded-lg border border-slate-100 dark:border-slate-700 flex items-center justify-between">
                              <div className="flex-1 min-w-0">
                                <p className="text-[10px] font-bold text-slate-900 dark:text-slate-100 truncate">{s.title}</p>
                                <div className="flex gap-2 mt-0.5">
                                  <span className="text-[8px] font-bold text-emerald-600 dark:text-emerald-400 uppercase">Reliability: {Math.round(s.reliability * 100)}%</span>
                                  <span className="text-[8px] font-bold text-slate-400 uppercase">Bias: {s.bias}</span>
                                </div>
                              </div>
                              <ExternalLink size={12} className="text-slate-300 ml-2" />
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                )}
              </div>
            )}
          </motion.div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-slate-400">
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Analyzing claims...</span>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700">
          <Button variant="ghost" size="icon" className="h-10 w-10 text-slate-400" onClick={() => playSound('click')}><Mic size={20} /></Button>
          <input 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
            placeholder="State your argument..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-slate-800 dark:text-white px-2"
          />
          <Button 
            onClick={handleSend}
            disabled={!input.trim() || isTyping}
            size="icon" 
            className="h-10 w-10 rounded-xl"
          >
            <Send size={18} />
          </Button>
        </div>
      </div>

      {/* Settings Modal */}
      <Modal 
        isOpen={showSettings} 
        onClose={() => setShowSettings(false)}
        title="Debate Settings"
      >
        <div className="space-y-2">
          {[
            { icon: <ShieldCheck size={18} />, label: 'Strict Fact-Checking', desc: 'AI will challenge every claim', active: true },
            { icon: <SettingsIcon size={18} />, label: 'Challenge Mode', desc: 'Harder difficulty level', active: false },
            { icon: <Share2 size={18} />, label: 'Export Transcript', desc: 'Save as PDF or Text', active: false },
            { icon: <Trash2 size={18} />, label: 'Clear History', desc: 'Reset this debate', active: false, danger: true },
            { icon: <Flag size={18} />, label: 'Report Issue', desc: 'Help improve AI accuracy', active: false }
          ].map(item => (
            <button 
              key={item.label}
              onClick={() => { playSound('click'); setShowSettings(false); }}
              className="w-full p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-800 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors group"
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "p-2 rounded-xl transition-colors",
                  item.danger ? "bg-rose-50 dark:bg-rose-900/20 text-rose-500" : "bg-slate-50 dark:bg-slate-800 text-slate-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400"
                )}>
                  {item.icon}
                </div>
                <div className="text-left">
                  <p className={cn("text-sm font-bold", item.danger ? "text-rose-600" : "text-slate-700 dark:text-slate-300")}>{item.label}</p>
                  <p className="text-[10px] text-slate-400">{item.desc}</p>
                </div>
              </div>
              {item.active && <div className="w-2 h-2 rounded-full bg-indigo-600" />}
            </button>
          ))}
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
            <h3 className="text-xl font-bold text-slate-900 dark:text-white">Save Your Progress</h3>
            <p className="text-sm text-slate-500">Sign in or create an account to save your debate results and earn accuracy points.</p>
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
