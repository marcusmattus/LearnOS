'use client';

import { use, useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useLearnStore } from '@/lib/store';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Brain, 
  ArrowRight, 
  RefreshCw, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle2, 
  ChevronLeft, 
  BookOpen, 
  Sparkles,
  Target,
  Layers,
  ChevronRight
} from 'lucide-react';
import DeveloperPanel, { devLog } from '@/components/DeveloperPanel';
import Link from 'next/link';
import { TeachingStrategy, Concept } from '@/types/learnos';
import { generateAdaptiveLesson, evaluateTeachBack } from '@/lib/services/gemini';
import { AdaptiveEngine } from '@/lib/engine/adaptive-engine';
import ReactMarkdown from 'react-markdown';

export default function LearnPage({ params }: { params: Promise<{ topic: string }> }) {
  const resolvedParams = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const bookIdParam = searchParams.get('bookId');

  const { 
    profile, 
    updateProfileScores, 
    updateKnowledgeState, 
    scannedBooks, 
    session, 
    enableDemoMode, 
    activeBookId 
  } = useLearnStore();

  const [strategy, setStrategy] = useState<TeachingStrategy>('SIMPLE_EXPLANATION');
  const [content, setContent] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'LEARN' | 'TEACH_BACK'>('LEARN');
  const [teachBackInput, setTeachBackInput] = useState('');
  const [teachBackResult, setTeachBackResult] = useState<any>(null);

  // Identify active book
  const currentBookId = bookIdParam || activeBookId || session?.bookId || 'atomic-habits';
  const activeBook = scannedBooks.find((b) => b.id === currentBookId) || scannedBooks[0];

  // Identify active concept
  const decodedTopic = decodeURIComponent(resolvedParams.topic);
  const activeConcept: Concept = 
    activeBook?.knowledgeGraph.concepts.find((c) => c.id === decodedTopic || c.title.toLowerCase() === decodedTopic.toLowerCase()) ||
    activeBook?.knowledgeGraph.concepts[0] ||
    {
      id: decodedTopic,
      title: decodedTopic.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase()),
      description: 'Understanding core principles and mental models through adaptive cognition.',
      difficulty: 6,
      prerequisites: [],
    };

  const loadLesson = async (newStrategy: TeachingStrategy) => {
    setLoading(true);
    setStrategy(newStrategy);

    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Generate Adaptive Lesson',
      details: {
        concept: activeConcept.title,
        book: activeBook?.title || 'General',
        strategy: newStrategy,
        profile_visual: profile?.visualResponse,
        profile_practical: profile?.practicalResponse,
      },
    });

    try {
      const lesson = await generateAdaptiveLesson(
        activeConcept,
        newStrategy,
        profile || {
          userId: 'guest',
          visualResponse: 85,
          exampleResponse: 80,
          practicalResponse: 75,
          conversationResponse: 70,
          abstractionTolerance: 50,
          preferredComplexity: 6,
          confidence: 60,
          updatedAt: Date.now(),
        },
        [],
        activeBook ? { title: activeBook.title, author: activeBook.author, coreThesis: activeBook.coreThesis } : undefined
      );
      setContent(lesson);

      devLog({
        model: 'SYSTEM',
        task: 'Lesson Rendered',
        details: { strategy: lesson.strategy, chars: lesson.content.length },
      });
    } catch (e) {
      console.error(e);
      // Fallback robust content
      setContent({
        conceptId: activeConcept.id,
        strategy: newStrategy,
        title: activeConcept.title,
        content: `### ${activeConcept.title}\n\n${activeConcept.description}\n\n**Key Takeaway:** ${activeConcept.keyTakeaway || 'Focus on system design over raw willpower.'}\n\n**Action Habit:** ${activeConcept.actionHabit || 'Apply this model in your daily schedule.'}`,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    const timer = setTimeout(() => {
      if (!isMounted) return;
      if (!profile) {
        enableDemoMode();
      }
      const initialStrategy = profile ? AdaptiveEngine.selectInitialStrategy(profile) : 'VISUAL_EXPLANATION';
      loadLesson(initialStrategy);
    }, 0);

    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeConcept.id]);


  const handleAnotherWay = async () => {
    setLoading(true);
    devLog({
      model: 'GEMMA 4 LOCAL',
      task: 'Evaluate Learner State',
      details: { event: 'Teach me another way', prev_strategy: strategy },
    });

    const activeProfile = profile || {
      userId: 'demo-user',
      visualResponse: 91,
      exampleResponse: 82,
      practicalResponse: 79,
      conversationResponse: 72,
      abstractionTolerance: 51,
      preferredComplexity: 6,
      confidence: 60,
      updatedAt: Date.now(),
    };

    const { nextStrategy, profileUpdates, debug } = await AdaptiveEngine.handleConfusion(
      activeProfile,
      strategy,
      "I don't understand this."
    );

    devLog({
      model: 'SYSTEM',
      task: 'Strategy Adapted',
      details: { next_strategy: nextStrategy, debug },
    });

    updateProfileScores(profileUpdates);
    await loadLesson(nextStrategy);
  };

  const handleTeachBackSubmit = async () => {
    if (!teachBackInput.trim()) return;
    setLoading(true);

    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Evaluate Teach-Back',
      details: {
        concept: activeConcept.title,
        input_length: teachBackInput.length,
      },
    });

    try {
      const result = await evaluateTeachBack(activeConcept, teachBackInput, activeBook?.title);
      setTeachBackResult(result);

      devLog({
        model: 'GEMMA 4 LOCAL',
        task: 'Update Mastery Profile',
        details: { understanding: result.understanding, next_strategy: result.recommended_strategy },
      });

      updateKnowledgeState(activeConcept.id, {
        mastery: result.understanding,
        confidence: result.confidence,
        misconceptions: result.misconceptions,
      });

      if (profile && result.understanding > 70) {
        updateProfileScores({ confidence: Math.min(100, profile.confidence + 10) });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0B12] text-[#F5F5F7]">
      {/* Header */}
      <header className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-[#2A2A3C] glass-panel">
        <div className="flex items-center gap-4">
          <Link
            href={activeBook ? `/books/${activeBook.id}` : '/'}
            className="p-2 rounded-xl bg-surface hover:bg-surface-hover border border-[#2A2A3C] transition-colors"
          >
            <ChevronLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wider">
                {activeBook?.title || 'LearnOS Masterclass'}
              </span>
              <span className="text-xs text-text-muted">Concept Difficulty {activeConcept.difficulty}/10</span>
            </div>
            <h1 className="text-lg md:text-xl font-bold tracking-tight">{activeConcept.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/scan"
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#151522] hover:bg-[#1E1E2E] border border-[#2A2A3C] text-xs font-semibold text-text-muted hover:text-white"
          >
            <BookOpen size={14} />
            <span>Scan Book</span>
          </Link>
        </div>
      </header>

      {/* Main Learning Body */}
      <main className="flex-1 flex flex-col items-center justify-center p-6 md:p-8 w-full max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center text-text-muted space-y-4 py-20"
            >
              <RefreshCw className="animate-spin text-brand-primary" size={32} />
              <div className="text-sm font-medium animate-pulse">Adapting explanation for your learning profile...</div>
            </motion.div>
          ) : mode === 'LEARN' ? (
            <motion.div
              key="lesson"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="w-full flex flex-col"
            >
              {/* Concept Card */}
              <div className="glass-panel p-6 md:p-8 rounded-2xl mb-6 flex-1 min-h-[420px] border border-[#2A2A3C]">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 mb-6 border-b border-[#2A2A3C] pb-4">
                  <h2 className="text-xl md:text-2xl font-bold text-white">{content?.title || activeConcept.title}</h2>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono px-3 py-1 bg-brand-primary/10 border border-brand-primary/30 rounded-full text-brand-secondary">
                      Strategy: {strategy.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>

                <div className="prose prose-invert prose-brand max-w-none text-base md:text-lg leading-relaxed space-y-4">
                  <ReactMarkdown>{content?.content || ''}</ReactMarkdown>
                </div>

                {content?.actionChallenge && (
                  <div className="mt-8 p-4 rounded-xl bg-brand-accent/10 border border-brand-accent/30 flex items-start gap-3">
                    <Target size={20} className="text-brand-accent shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs font-bold uppercase tracking-wider text-brand-accent mb-0.5">
                        2-Minute Action Challenge
                      </div>
                      <div className="text-sm text-gray-200">{content.actionChallenge}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <button
                  onClick={() => setMode('TEACH_BACK')}
                  className="p-4 rounded-xl border border-[#2A2A3C] bg-[#151522] hover:bg-[#1E1E2E] hover:border-brand-accent transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
                >
                  <CheckCircle2 className="text-text-muted group-hover:text-brand-accent transition-colors" size={20} />
                  <span className="text-sm font-semibold">I Understand</span>
                </button>

                <button
                  onClick={handleAnotherWay}
                  className="p-4 rounded-xl border border-brand-primary/40 bg-brand-primary/15 hover:bg-brand-primary/25 transition-all flex items-center justify-center gap-2.5 group cursor-pointer shadow-lg"
                >
                  <RefreshCw className="text-brand-primary group-hover:rotate-180 transition-transform duration-500" size={20} />
                  <span className="text-sm font-bold text-brand-primary">Teach Me Another Way</span>
                </button>

                <button
                  onClick={() => setMode('TEACH_BACK')}
                  className="p-4 rounded-xl border border-[#2A2A3C] bg-[#151522] hover:bg-[#1E1E2E] hover:border-brand-secondary transition-all flex items-center justify-center gap-2.5 group cursor-pointer"
                >
                  <MessageSquare className="text-text-muted group-hover:text-brand-secondary transition-colors" size={20} />
                  <span className="text-sm font-semibold">Teach It Back</span>
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="teach-back"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-2xl"
            >
              <div className="mb-6 text-center">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-secondary/10 border border-brand-secondary/30 text-brand-secondary text-xs font-bold uppercase tracking-wider mb-2">
                  <Sparkles size={14} /> Comprehension & Application Diagnostic
                </div>
                <h2 className="text-2xl md:text-3xl font-bold mb-2 text-white">Teach It Back</h2>
                <p className="text-text-muted text-sm max-w-md mx-auto">
                  Explain &ldquo;{activeConcept.title}&rdquo; in your own words or describe how you will implement this habit in real life.
                </p>
              </div>

              {!teachBackResult ? (
                <div className="flex flex-col gap-4">
                  <textarea
                    value={teachBackInput}
                    onChange={(e) => setTeachBackInput(e.target.value)}
                    className="w-full h-44 p-4 rounded-2xl bg-surface border border-[#2A2A3C] focus:border-brand-secondary focus:outline-none resize-none text-base text-white placeholder-text-muted"
                    placeholder={`e.g. In my daily routine, I can apply ${activeConcept.title} by...`}
                  />
                  <div className="flex justify-between items-center">
                    <button
                      onClick={() => setMode('LEARN')}
                      className="text-xs text-text-muted hover:text-white px-4 py-2"
                    >
                      Back to Lesson
                    </button>
                    <button
                      onClick={handleTeachBackSubmit}
                      disabled={!teachBackInput.trim()}
                      className="bg-brand-secondary hover:bg-brand-secondary/90 text-black font-bold px-6 py-2.5 rounded-xl text-sm disabled:opacity-50 transition-all shadow-lg"
                    >
                      Submit Explanation
                    </button>
                  </div>
                </div>
              ) : (
                <div className="glass-panel p-6 md:p-8 rounded-2xl border border-[#2A2A3C]">
                  <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#2A2A3C]">
                    <div>
                      <h3 className="text-lg font-bold text-white">Understanding Analysis</h3>
                      <div className="text-xs text-text-muted">Mastery Evaluation</div>
                    </div>
                    <div className="text-3xl font-extrabold text-brand-accent">
                      {teachBackResult.understanding}%
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <h4 className="text-xs font-bold text-text-muted uppercase tracking-wider mb-1.5">
                        Cognitive Feedback
                      </h4>
                      <p className="text-sm md:text-base text-gray-200 leading-relaxed">
                        {teachBackResult.feedback}
                      </p>
                    </div>

                    {teachBackResult.misconceptions?.length > 0 && (
                      <div className="p-4 bg-red-950/30 border border-red-500/30 rounded-xl">
                        <h4 className="flex items-center gap-2 text-xs font-bold text-red-400 mb-2 uppercase tracking-wider">
                          <AlertCircle size={14} /> Clarification Needed
                        </h4>
                        <ul className="list-disc list-inside text-xs md:text-sm text-red-200 space-y-1">
                          {teachBackResult.misconceptions.map((m: string, i: number) => (
                            <li key={i}>{m}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="mt-8 pt-4 border-t border-[#2A2A3C] flex justify-between items-center">
                    <button
                      onClick={() => {
                        setTeachBackResult(null);
                        setTeachBackInput('');
                        setMode('LEARN');
                      }}
                      className="text-xs text-text-muted hover:text-white"
                    >
                      Review Material
                    </button>

                    <button
                      onClick={() => {
                        setTeachBackResult(null);
                        setTeachBackInput('');
                        if (teachBackResult.understanding < 80) {
                          loadLesson(teachBackResult.recommended_strategy || 'VISUAL_EXPLANATION');
                          setMode('LEARN');
                        } else {
                          if (activeBook) {
                            router.push(`/books/${activeBook.id}`);
                          } else {
                            router.push('/');
                          }
                        }
                      }}
                      className="flex items-center gap-2 bg-white text-black px-6 py-2.5 rounded-xl font-bold text-xs hover:bg-gray-200 transition-colors"
                    >
                      <span>
                        {teachBackResult.understanding < 80
                          ? 'Strengthen Weaknesses'
                          : 'Return to Book Path'}
                      </span>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <DeveloperPanel />
    </div>
  );
}

