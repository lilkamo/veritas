export type ConfidenceLevel = 'high' | 'moderate' | 'limited';

export interface Source {
  title: string;
  url: string;
  reliability: number; // 0-1
  bias: 'neutral' | 'left' | 'right' | 'uncertain';
}

export interface FactCheck {
  claim: string;
  isCorrect: boolean;
  evidence: string;
  sources: Source[];
}

export interface Message {
  id: string;
  role: 'user' | 'ai';
  content: string;
  timestamp: number;
  factCheck?: FactCheck;
  confidence?: ConfidenceLevel;
  fallacies?: string[];
}

export interface Scorecard {
  logic: number; // 0-100
  evidence: number; // 0-100
  clarity: number; // 0-100
  truthAlignment: number; // 0-100
  explanation: string;
  strengths: string[];
  weaknesses: string[];
}

export interface Debate {
  id: string;
  topic: string;
  summary: string;
  messages: Message[];
  scorecard?: Scorecard;
  outcome: string;
  user: {
    name: string;
    avatar: string;
  };
}

export type Post = Debate;

export interface UserProfile {
  name: string;
  bio: string;
  accuracyScore: number;
  debateCount: number;
  topics: string[];
  followers: number;
  following: number;
}
