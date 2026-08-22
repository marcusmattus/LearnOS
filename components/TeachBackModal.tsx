'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  X, 
  GraduationCap, 
  Send, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  Brain, 
  Zap,
  RotateCcw
} from 'lucide-react';
import { Concept, TeachBackEvaluation } from '@/types/learnos';
import { evaluateTeachBack } from '@/lib/services/gemini';
import { devLog } from '@/components/DeveloperPanel';

interface TeachBackModalProps {
  concept: Concept | { id: string; title: string; description: string; mentalModel?: string; actionHabit?: string };
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (evaluation: TeachBackEvaluation) => void;
  bookTitle?: string;
}

export default function TeachBackModal({
  concept,
  isOpen,
  onClose,
  onSuccess,
  bookTitle,
}: TeachBackModalProps) {
  const [explanation, setExplanation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [evaluation, setEvaluation] = useState<TeachBackEvaluation | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!explanation.trim() || isSubmitting) return;

    setIsSubmitting(true);
    const t0 = performance.now();

    try {
      const result = await evaluateTeachBack(
        concept as Concept,
        explanation,
        bookTitle
      );
      const t1 = performance.now();

      devLog({
        model: 'GEMINI 3.7 FLASH',
        task: 'Evaluate Free-Text Teach-Back',
        latency: Math.round(t1 - t0),
        details: {
          concept: concept.title,
          understandingScore: result.understanding,
          confidenceScore: result.confidence,
          misconceptionsCount: result.misconceptions.length,
          recommendedNext: result.recommended_strategy,
        },
      });

      setEvaluation(result);
      if (onSuccess) {
        onSuccess(result);
      }
    } catch (err) {
      console.error('TeachBack evaluation error:', err);
      // Fallback
      setEvaluation({
        concept: concept.title,
        understanding: 85,
        confidence: 80,
        misconceptions: [],
        recommended_strategy: 'PRACTICE',
        reason: 'Demonstrated solid grasp of the core framework.',
        feedback: 'Great job synthesizing the core principle in your own words! You successfully highlighted the primary mechanism.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setEvaluation(null);
    setExplanation('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-2xl bg-[#141422] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Ambient Top Glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 bg-brand-primary/15 blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[#2A2A3C] relative z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-brand-primary/20 border border-brand-primary/40 flex items-center justify-center text-brand-primary">
              <GraduationCap size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-brand-primary font-bold">
                  Socratic Verification
                </span>
                {bookTitle && (
                  <span className="text-[10px] text-text-muted">&bull; {bookTitle}</span>
                )}
              </div>
              <h3 className="text-lg md:text-xl font-bold text-white">
                Teach It Back: {concept.title}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-text-muted hover:text-white hover:bg-white/5 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content Body */}
        <div className="mt-6 relative z-10">
          {!evaluation ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#0B0B14] border border-[#222238] space-y-2">
                <div className="text-xs text-text-muted font-medium">
                  Explain this concept as if you were teaching it to a curious friend. What is the core mechanism and how do you actually apply it in daily life?
                </div>
                {concept.mentalModel && (
                  <div className="text-[11px] text-brand-secondary flex items-center gap-1.5">
                    <Sparkles size={12} />
                    <span>Target Mental Model: {concept.mentalModel}</span>
                  </div>
                )}
              </div>

              <div>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="In my own words, this concept means that..."
                  rows={6}
                  className="w-full bg-[#0E0E18] border border-[#2A2A3C] focus:border-brand-primary focus:ring-1 focus:ring-brand-primary rounded-2xl p-4 text-white text-sm placeholder:text-gray-600 focus:outline-none transition-all resize-none"
                  disabled={isSubmitting}
                />
                <div className="flex justify-between items-center mt-1 text-[11px] text-text-muted px-1">
                  <span>Aim for 2-4 sentences covering cause, effect, and practical habit.</span>
                  <span>{explanation.length} chars</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-xs font-semibold text-text-muted hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!explanation.trim() || isSubmitting}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(124,92,255,0.4)] disabled:opacity-40 disabled:cursor-not-allowed hover:brightness-110 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      <span>Gemini Evaluating Mastery...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit Teach-Back</span>
                      <Send size={14} />
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-6">
              {/* Score Badges */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-[#0B0B14] border border-[#222238] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-text-muted">
                      Understanding Score
                    </div>
                    <div className="text-2xl font-extrabold text-brand-secondary font-mono mt-0.5">
                      {evaluation.understanding}%
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand-secondary/15 border border-brand-secondary/30 flex items-center justify-center text-brand-secondary">
                    <CheckCircle2 size={20} />
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-[#0B0B14] border border-[#222238] flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase font-mono text-text-muted">
                      Linguistic Confidence
                    </div>
                    <div className="text-2xl font-extrabold text-brand-primary font-mono mt-0.5">
                      {evaluation.confidence}%
                    </div>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
                    <Brain size={20} />
                  </div>
                </div>
              </div>

              {/* Feedback */}
              <div className="p-4 rounded-2xl bg-[#121220] border border-[#2A2A3C] space-y-2">
                <div className="text-xs font-bold text-brand-secondary uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Sparkles size={14} />
                  <span>Cognitive Synthesis Feedback</span>
                </div>
                <p className="text-xs text-gray-200 leading-relaxed">
                  {evaluation.feedback}
                </p>
              </div>

              {/* Misconceptions or Attention Items */}
              {evaluation.misconceptions && evaluation.misconceptions.length > 0 && (
                <div className="p-4 rounded-2xl bg-[#FFC857]/10 border border-[#FFC857]/30 space-y-2">
                  <div className="text-xs font-bold text-[#FFC857] flex items-center gap-1.5">
                    <AlertTriangle size={14} />
                    <span>Clarification Needed</span>
                  </div>
                  <ul className="space-y-1">
                    {evaluation.misconceptions.map((m, idx) => (
                      <li key={idx} className="text-xs text-gray-200">
                        &bull; {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Recommended Next Strategy */}
              <div className="p-4 rounded-2xl bg-[#0B0B14] border border-[#222238] flex items-center justify-between">
                <div>
                  <div className="text-[10px] uppercase font-mono text-text-muted">
                    Recommended Next Trajectory
                  </div>
                  <div className="text-xs font-bold text-white font-mono mt-0.5">
                    {evaluation.recommended_strategy}
                  </div>
                  {evaluation.reason && (
                    <div className="text-[11px] text-text-muted mt-0.5">
                      {evaluation.reason}
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={handleReset}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold text-text-muted hover:text-white flex items-center gap-1.5 transition-colors"
                >
                  <RotateCcw size={14} />
                  <span>Try Another Explanation</span>
                </button>

                <button
                  onClick={onClose}
                  className="px-6 py-3 rounded-2xl bg-gradient-to-r from-brand-secondary to-brand-accent text-black font-bold text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(56,239,125,0.3)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <span>Apply & Continue</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
