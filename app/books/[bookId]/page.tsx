'use client';

import { use, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ArrowLeft, 
  Sparkles, 
  Brain, 
  CheckCircle2, 
  Circle, 
  Zap, 
  Activity, 
  ChevronRight, 
  Layers, 
  Target, 
  Compass, 
  Sliders, 
  Camera,
  Play,
  RotateCcw,
  Check,
  Network,
  Radar
} from 'lucide-react';
import { useLearnStore } from '@/lib/store';
import DeveloperPanel, { devLog } from '@/components/DeveloperPanel';
import { Concept, TeachingStrategy } from '@/types/learnos';
import KnowledgeMap from '@/components/KnowledgeMap';
import PathAlignmentGraph from '@/components/PathAlignmentGraph';
import CognitiveAlignmentRadar from '@/components/CognitiveAlignmentRadar';

export default function BookLearningPathPage({ params }: { params: Promise<{ bookId: string }> }) {
  const resolvedParams = use(params);
  const router = useRouter();
  const { 
    scannedBooks, 
    knowledgeStates, 
    startSession, 
    profile, 
    enableDemoMode, 
    toggleHabitCompletion 
  } = useLearnStore();

  const [activeTab, setActiveTab] = useState<'map' | 'path' | 'concepts' | 'habits'>('map');

  useEffect(() => {
    if (!profile) {
      enableDemoMode();
    }
  }, [profile, enableDemoMode]);

  // Find book from store
  const book = scannedBooks.find((b) => b.id === resolvedParams.bookId) || scannedBooks[0];

  if (!book) {
    return (
      <div className="min-h-screen bg-[#0B0B12] text-white flex flex-col items-center justify-center p-6">
        <h2 className="text-xl font-bold mb-4">Book Not Found</h2>
        <Link href="/scan" className="px-6 py-3 rounded-xl bg-brand-primary text-white text-sm font-semibold">
          Go to Book Scanner
        </Link>
      </div>
    );
  }

  // Calculate stats
  const totalConcepts = book.knowledgeGraph.concepts.length;
  const completedConcepts = book.knowledgeGraph.concepts.filter(
    (c) => (knowledgeStates[c.id]?.mastery || 0) >= 75
  ).length;
  const calculatedMastery = totalConcepts > 0 ? Math.round((completedConcepts / totalConcepts) * 100) : 0;

  const handleStartConcept = (concept: Concept) => {
    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Initiating Concept Learning Session',
      details: {
        book: book.title,
        concept: concept.title,
        difficulty: concept.difficulty,
      },
    });

    startSession(book.title, concept.id, book.id);
    router.push(`/learn/${encodeURIComponent(concept.id)}?bookId=${book.id}`);
  };

  // Convert concepts to ConceptNode format for KnowledgeMap
  const mapNodes = book.knowledgeGraph.concepts.map((c) => ({
    id: c.id,
    title: c.title,
    description: c.description,
    mastery: knowledgeStates[c.id]?.mastery || 0,
    confidence: knowledgeStates[c.id]?.confidence || 50,
    prerequisites: c.prerequisites || [],
    misconceptions: knowledgeStates[c.id]?.misconceptions || [],
    mentalModel: c.mentalModel,
    keyTakeaway: c.keyTakeaway,
    actionHabit: c.actionHabit,
    difficulty: c.difficulty,
  }));

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0B12] text-[#F5F5F7]">
      {/* Top Navigation */}
      <header className="flex items-center justify-between px-6 md:px-8 py-4 border-b border-[#2A2A3C] glass-panel">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-xl bg-surface hover:bg-surface-hover border border-[#2A2A3C] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-accent/20 text-brand-accent border border-brand-accent/30 uppercase tracking-wide">
                Self-Help Masterpath
              </span>
              <span className="text-xs text-text-muted">{book.category}</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">{book.title}</h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/scan"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#151522] hover:bg-[#1E1E2E] border border-[#2A2A3C] text-xs font-semibold text-white transition-colors"
          >
            <Camera size={14} className="text-brand-secondary" />
            <span>Scan Another Book</span>
          </Link>
        </div>
      </header>

      {/* Hero Banner with Book Thesis */}
      <div className="bg-gradient-to-b from-[#151522] to-[#0B0B12] border-b border-[#2A2A3C] px-6 md:px-8 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-6">
            <div className="max-w-3xl">
              <div className="text-xs font-semibold text-brand-secondary mb-1">
                BY {book.author.toUpperCase()}
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold mb-3 tracking-tight">
                {book.title}
              </h2>
              <div className="bg-brand-primary/10 border-l-4 border-brand-primary p-4 rounded-r-xl mb-4">
                <div className="text-[11px] uppercase tracking-wider text-brand-primary font-bold mb-1">
                  Core Philosophy & Mental Model
                </div>
                <p className="text-sm md:text-base font-medium text-white italic">
                  &ldquo;{book.coreThesis}&rdquo;
                </p>
              </div>
              <p className="text-xs md:text-sm text-text-muted leading-relaxed">
                {book.summary}
              </p>
            </div>

            {/* Mastery Card */}
            <div className="glass-panel p-6 rounded-2xl md:w-72 flex flex-col justify-between border border-[#2A2A3C]">
              <div>
                <div className="flex justify-between items-center mb-1 text-xs text-text-muted">
                  <span>Overall Mastery</span>
                  <span className="font-bold text-white">{calculatedMastery}%</span>
                </div>
                <div className="h-2.5 w-full bg-[#2A2A3C] rounded-full overflow-hidden mb-4">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${calculatedMastery}%` }}
                    transition={{ duration: 0.8 }}
                    className="h-full bg-gradient-to-r from-brand-primary to-brand-secondary"
                  />
                </div>
                <div className="text-xs text-text-muted flex justify-between">
                  <span>Concepts:</span>
                  <span className="text-white font-semibold">
                    {completedConcepts} of {totalConcepts} Mastered
                  </span>
                </div>
              </div>

              {book.knowledgeGraph.concepts[0] && (
                <button
                  onClick={() => handleStartConcept(book.knowledgeGraph.concepts[0])}
                  className="mt-6 w-full flex items-center justify-center gap-2 bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold py-2.5 rounded-xl text-xs transition-all shadow-lg cursor-pointer"
                >
                  <Play fill="currentColor" size={12} />
                  <span>Start Next Lesson</span>
                </button>
              )}
            </div>
          </div>

          {/* Sub Navigation */}
          <div className="flex gap-4 mt-8 border-b border-[#2A2A3C] overflow-x-auto">
            <button
              onClick={() => setActiveTab('map')}
              className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative cursor-pointer shrink-0 ${
                activeTab === 'map'
                  ? 'text-brand-secondary'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Network size={16} />
                <span>Knowledge Map</span>
              </div>
              {activeTab === 'map' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-secondary"
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('path')}
              className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative cursor-pointer shrink-0 ${
                activeTab === 'path'
                  ? 'text-brand-secondary'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Compass size={16} />
                <span>Path Alignment & Radar</span>
              </div>
              {activeTab === 'path' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-secondary"
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('concepts')}
              className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative cursor-pointer shrink-0 ${
                activeTab === 'concepts'
                  ? 'text-brand-secondary'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Brain size={16} />
                <span>Mental Models Grid ({book.knowledgeGraph.concepts.length})</span>
              </div>
              {activeTab === 'concepts' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-secondary"
                />
              )}
            </button>

            <button
              onClick={() => setActiveTab('habits')}
              className={`pb-3 text-xs font-bold uppercase tracking-wider transition-colors relative cursor-pointer shrink-0 ${
                activeTab === 'habits'
                  ? 'text-brand-secondary'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <div className="flex items-center gap-2">
                <Target size={16} />
                <span>Daily Habits ({book.habits.length})</span>
              </div>
              {activeTab === 'habits' && (
                <motion.div
                  layoutId="tab-underline"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-brand-secondary"
                />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl mx-auto w-full p-6 md:p-8 space-y-8">
        {activeTab === 'map' && (
          <KnowledgeMap
            nodes={mapNodes}
            bookId={book.id}
            bookTitle={book.title}
          />
        )}

        {activeTab === 'path' && (
          <div className="space-y-8">
            <PathAlignmentGraph
              concepts={book.knowledgeGraph.concepts}
              knowledgeStates={knowledgeStates}
              profile={profile}
              bookId={book.id}
            />
            <CognitiveAlignmentRadar
              profile={profile}
            />
          </div>
        )}

        {activeTab === 'concepts' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-lg font-bold">Sequenced Mental Models</h3>
                <p className="text-xs text-text-muted">
                  Adaptive lessons discover your comprehension patterns and change explanation styles in real-time.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {book.knowledgeGraph.concepts.map((concept, index) => {
                const state = knowledgeStates[concept.id];
                const mastery = state?.mastery || 0;
                const isMastered = mastery >= 75;

                return (
                  <motion.div
                    key={concept.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="glass-panel p-5 rounded-2xl flex flex-col justify-between hover:border-brand-primary/60 transition-all border border-[#2A2A3C] group"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="w-6 h-6 rounded-full bg-[#1E1E2E] text-brand-secondary font-bold text-xs flex items-center justify-center border border-[#2A2A3C]">
                            {index + 1}
                          </span>
                          <span className="text-[10px] font-mono uppercase tracking-wider text-text-muted">
                            Difficulty {concept.difficulty}/10
                          </span>
                        </div>

                        {isMastered ? (
                          <div className="flex items-center gap-1 text-[11px] text-brand-accent font-bold">
                            <CheckCircle2 size={14} /> Mastered
                          </div>
                        ) : mastery > 0 ? (
                          <div className="text-[11px] text-brand-secondary font-bold">
                            {mastery}% In Progress
                          </div>
                        ) : (
                          <div className="text-[11px] text-text-muted">Not Started</div>
                        )}
                      </div>

                      <h4 className="text-base font-bold mb-1.5 group-hover:text-brand-secondary transition-colors">
                        {concept.title}
                      </h4>

                      <p className="text-xs text-gray-300 leading-relaxed mb-3">
                        {concept.description}
                      </p>

                      {concept.mentalModel && (
                        <div className="bg-[#151522] px-3 py-2 rounded-xl text-[11px] text-gray-400 mb-2 border border-[#2A2A3C]/50 flex items-start gap-2">
                          <Sparkles size={13} className="text-brand-primary shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-gray-200">Mental Model:</strong> {concept.mentalModel}
                          </span>
                        </div>
                      )}

                      {concept.actionHabit && (
                        <div className="bg-[#151522] px-3 py-2 rounded-xl text-[11px] text-gray-400 mb-4 border border-[#2A2A3C]/50 flex items-start gap-2">
                          <Target size={13} className="text-brand-accent shrink-0 mt-0.5" />
                          <span>
                            <strong className="text-gray-200">Micro-Habit:</strong> {concept.actionHabit}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="pt-2 border-t border-[#2A2A3C]/50 flex items-center justify-between">
                      <div className="text-[11px] text-text-muted">
                        Adaptive strategies available
                      </div>
                      <button
                        onClick={() => handleStartConcept(concept)}
                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#1E1E2E] hover:bg-brand-primary text-white text-xs font-semibold transition-colors border border-[#2A2A3C] hover:border-transparent cursor-pointer"
                      >
                        <span>Learn Concept</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'habits' && (
          <div className="max-w-4xl mx-auto">
            <div className="mb-6">
              <h3 className="text-lg font-bold mb-1">Behavioral Implementation Matrix</h3>
              <p className="text-xs text-text-muted">
                Transform passive reading into daily neurological habits using implementation intentions (&ldquo;When X occurs, I will execute Y&rdquo;).
              </p>
            </div>

            <div className="space-y-3">
              {book.habits.map((habit) => (
                <motion.div
                  key={habit.id}
                  layout
                  onClick={() => toggleHabitCompletion(book.id, habit.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
                    habit.completed
                      ? 'bg-brand-accent/5 border-brand-accent/30'
                      : 'glass-panel border-[#2A2A3C] hover:border-brand-primary/40'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                        habit.completed
                          ? 'bg-brand-accent text-black font-bold'
                          : 'border-2 border-[#2A2A3C] text-transparent'
                      }`}
                    >
                      <Check size={14} />
                    </div>

                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h4
                          className={`text-sm font-bold ${
                            habit.completed ? 'line-through text-text-muted' : 'text-white'
                          }`}
                        >
                          {habit.title}
                        </h4>
                        <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-[#1E1E2E] text-text-muted">
                          {habit.frequency}
                        </span>
                      </div>

                      <div className="text-xs text-gray-300 mb-1">
                        <span className="text-brand-secondary font-semibold">Trigger: </span>
                        {habit.implementationTrigger}
                      </div>

                      <div className="text-xs text-gray-400">
                        <span className="text-brand-accent font-semibold">Action: </span>
                        {habit.actionStep}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] text-text-muted shrink-0">
                    {habit.completed ? 'Completed' : 'Click to check'}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </main>

      <DeveloperPanel />
    </div>
  );
}
