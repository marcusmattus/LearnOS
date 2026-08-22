'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Brain, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  GraduationCap, 
  Layers, 
  Compass, 
  Activity, 
  ArrowRight 
} from 'lucide-react';
import { StrategyType, LearningProfile, AIExecutionLog, Concept } from '@/types/index';
import { HybridLearningEngine } from '@/lib/services/orchestrator';

interface Props {
  profile: LearningProfile;
  conceptTitle?: string;
  concept?: Concept;
  initialStrategy?: StrategyType;
  initialContent?: string;
  onProfileUpdate: (p: LearningProfile) => void;
  onLog?: (log: AIExecutionLog) => void;
  onOpenTeachBack: () => void;
  bookTitle?: string;
}

export const LessonCanvas: React.FC<Props> = ({
  profile,
  conceptTitle = 'Identity-Based Habit Formation',
  concept,
  initialStrategy = 'SIMPLE_EXPLANATION',
  initialContent,
  onProfileUpdate,
  onLog,
  onOpenTeachBack,
  bookTitle,
}) => {
  const currentConcept = concept?.title || conceptTitle;
  const [strategy, setStrategy] = useState<StrategyType>(initialStrategy);
  const [lessonText, setLessonText] = useState<string>(
    initialContent ||
      `### The Identity Shift Principle\n\nTrue behavior change is not about what you want to achieve, but **who you wish to become**.\n\nEvery action you take is a vote for the type of person you wish to become. When you shift from outcome-based goals (*"I want to run a marathon"*) to identity-based affirmations (*"I am a runner"*), your cognitive resistance dissolves.\n\n\`\`\`\n[ OUTCOME: What you get ]\n       ^\n[ PROCESS: What you do ]\n       ^\n[ IDENTITY: Who you are ] <--- Core Cognitive Driver\n\`\`\``
  );
  const [isAdapting, setIsAdapting] = useState(false);
  const [lastAction, setLastAction] = useState<string | null>(null);

  const triggerAdaptation = async (action: 'CONFUSED' | 'TEACH_ANOTHER_WAY' | 'UNDERSTOOD') => {
    setIsAdapting(true);
    setLastAction(action);
    try {
      const result = await HybridLearningEngine.handleAdaptationEvent(
        action,
        currentConcept,
        profile,
        onLog
      );
      setStrategy(result.strategy);
      setLessonText(result.lesson);
      onProfileUpdate(result.updatedProfile);
    } catch (e) {
      console.error('Adaptation event error:', e);
    } finally {
      setIsAdapting(false);
    }
  };

  const getStrategyLabel = (s: StrategyType) => {
    switch (s) {
      case 'VISUAL_EXPLANATION':
        return 'Visual Diagram & Schema';
      case 'REAL_WORLD_ANALOGY':
        return 'Real-World Metaphor & Story';
      case 'STEP_BY_STEP':
        return 'Sequential Execution Checklist';
      case 'TEACH_BACK':
        return 'Socratic Teach-Back Mode';
      case 'PRACTICE':
        return '2-Minute Implementation Challenge';
      default:
        return 'Conceptual Synthesis';
    }
  };

  return (
    <div className="bg-[#151522] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 max-w-4xl mx-auto shadow-2xl relative overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Badge */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b border-[#2A2A3C] relative z-10">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
              Current Teaching Strategy
            </span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-secondary opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-secondary"></span>
            </span>
          </div>
          <div className="text-brand-secondary font-mono font-bold text-sm mt-0.5 flex items-center gap-2">
            <Sparkles size={14} />
            <span>{strategy}</span>
            <span className="text-xs text-text-muted font-normal">
              &bull; {getStrategyLabel(strategy)}
            </span>
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-[10px] uppercase font-mono tracking-wider text-text-muted">
            {bookTitle ? bookTitle : 'Adaptive Concept Node'}
          </div>
          <div className="text-white font-bold text-sm mt-0.5 flex items-center gap-1.5 sm:justify-end">
            <Brain size={14} className="text-brand-primary" />
            <span>{currentConcept}</span>
          </div>
        </div>
      </div>

      {/* Lesson Viewport */}
      <div className="bg-[#0B0B14] rounded-2xl p-6 md:p-8 min-h-[260px] flex flex-col justify-center border border-[#222238] relative overflow-hidden">
        <AnimatePresence>
          {isAdapting && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-[#0B0B14]/95 backdrop-blur-md flex flex-col items-center justify-center gap-3 z-20"
            >
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-brand-primary rounded-full animate-ping" />
                <div className="w-3 h-3 bg-brand-secondary rounded-full animate-bounce" />
                <div className="w-3 h-3 bg-brand-accent rounded-full animate-pulse" />
              </div>
              <span className="text-xs font-mono text-white font-semibold">
                Gemma (Local) & Gemini (Cloud) Synthesizing Cognitive Shift...
              </span>
              <span className="text-[11px] text-text-muted font-mono">
                Pivoting to {profile.visualResponse > 80 ? 'Structural Visual Schema' : 'Relatable Real-World Analogy'}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="text-gray-100 text-sm md:text-base leading-relaxed space-y-4">
          <div className="prose prose-invert max-w-none prose-headings:text-white prose-headings:font-bold prose-p:text-gray-200 prose-code:text-brand-secondary prose-pre:bg-[#121220] prose-pre:border prose-pre:border-[#2A2A3C] prose-pre:rounded-xl">
            <ReactMarkdown>{lessonText}</ReactMarkdown>
          </div>
        </div>
      </div>

      {/* Adaptive Control Actions */}
      <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-3 relative z-10">
        <button
          onClick={() => triggerAdaptation('UNDERSTOOD')}
          disabled={isAdapting}
          className="py-3 px-3.5 bg-brand-accent/10 hover:bg-brand-accent/20 border border-brand-accent/40 text-brand-accent rounded-2xl font-bold text-xs transition flex items-center justify-center gap-2 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
        >
          <CheckCircle2 size={15} />
          <span>✓ I Understand</span>
        </button>

        <button
          onClick={() => triggerAdaptation('CONFUSED')}
          disabled={isAdapting}
          className="py-3 px-3.5 bg-[#FFC857]/10 hover:bg-[#FFC857]/20 border border-[#FFC857]/40 text-[#FFC857] rounded-2xl font-bold text-xs transition flex items-center justify-center gap-2 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
        >
          <AlertCircle size={15} />
          <span>△ I&apos;m Confused</span>
        </button>

        <button
          onClick={() => triggerAdaptation('TEACH_ANOTHER_WAY')}
          disabled={isAdapting}
          className="py-3 px-3.5 bg-brand-primary/20 hover:bg-brand-primary/40 border border-brand-primary text-white rounded-2xl font-bold text-xs transition shadow-[0_0_16px_rgba(124,92,255,0.3)] flex items-center justify-center gap-2 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
        >
          <RefreshCw size={15} className={isAdapting ? 'animate-spin' : ''} />
          <span>🔄 Teach Another Way</span>
        </button>

        <button
          onClick={onOpenTeachBack}
          disabled={isAdapting}
          className="py-3 px-3.5 bg-white/5 hover:bg-white/10 border border-white/20 text-white rounded-2xl font-bold text-xs transition flex items-center justify-center gap-2 hover:scale-[1.02] cursor-pointer disabled:opacity-50"
        >
          <GraduationCap size={16} className="text-brand-secondary" />
          <span>🎓 Teach It Back</span>
        </button>
      </div>
    </div>
  );
};

export default LessonCanvas;
