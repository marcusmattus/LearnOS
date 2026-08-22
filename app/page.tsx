'use client';

import { useEffect, useState } from 'react';
import { useLearnStore } from '@/lib/store';
import { motion } from 'motion/react';
import { 
  Brain, 
  Sparkles, 
  BookOpen, 
  ChevronRight, 
  Activity, 
  Zap, 
  Play, 
  Camera, 
  Target, 
  Layers, 
  Sliders,
  CheckCircle2,
  Network,
  RotateCcw,
  SlidersHorizontal,
  Compass
} from 'lucide-react';
import DeveloperPanel, { devLog } from '@/components/DeveloperPanel';
import Navigation from '@/components/Navigation';
import KnowledgeMap from '@/components/KnowledgeMap';
import LearningProfileComponent from '@/components/LearningProfile';
import TrajectoryRoadmap from '@/components/TrajectoryRoadmap';
import CognitiveAlignmentRadar from '@/components/CognitiveAlignmentRadar';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function Home() {
  const { 
    profile, 
    setProfile,
    isDemoMode, 
    enableDemoMode, 
    startSession, 
    scannedBooks, 
    activeBookId,
    knowledgeStates 
  } = useLearnStore();
  const router = useRouter();

  const handleStartDemo = () => {
    devLog({
      model: 'SYSTEM',
      task: 'Initializing Demo Mode',
      details: { action: 'Creating profile', target: 'Atomic Habits Masterpath' }
    });
    enableDemoMode();
    const firstBook = scannedBooks[0];
    if (firstBook) {
      startSession(firstBook.title, firstBook.knowledgeGraph.concepts[0]?.id || 'identity-based-habits', firstBook.id);
      router.push(`/books/${firstBook.id}`);
    } else {
      router.push('/scan');
    }
  };

  const activeFeaturedBook = scannedBooks.find((b) => b.id === activeBookId) || scannedBooks[0];

  // Convert concepts to ConceptNode format for KnowledgeMap
  const mapNodes = activeFeaturedBook ? activeFeaturedBook.knowledgeGraph.concepts.map((c) => ({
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
  })) : [];

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0B12] text-[#F5F5F7]">
      <Navigation />

      {/* Main Content */}
      <main className="flex-1 flex flex-col p-6 md:p-8 max-w-7xl mx-auto w-full space-y-10">
        {!profile ? (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto my-auto py-12"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-brand-primary/10 border border-brand-primary/30 text-brand-secondary text-xs font-bold uppercase tracking-wider mb-6">
              <Sparkles size={14} /> Multimodal Book Ingestion & Adaptive Learning Loop
            </div>

            <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight tracking-tight">
              Don&apos;t adapt the learner to the lesson. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent">
                Adapt the lesson to the learner.
              </span>
            </h2>

            <p className="text-base md:text-lg text-text-muted mb-10 max-w-2xl mx-auto leading-relaxed">
              Scan any self-help or personal growth book with your camera. LearnOS automatically extracts core mental models, behavioral habit loops, and creates an adaptive learning path that continuously shifts explanation strategies to match how your brain learns best.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/scan"
                className="w-full sm:w-auto flex items-center justify-center gap-2.5 bg-brand-primary hover:bg-brand-primary/90 text-white px-8 py-4 rounded-2xl font-bold transition-all transform hover:scale-105 shadow-[0_0_30px_rgba(124,92,255,0.4)] cursor-pointer"
              >
                <Camera size={20} />
                <span>SCAN A BOOK WITH CAMERA</span>
              </Link>
              <button 
                onClick={handleStartDemo}
                className="w-full sm:w-auto flex items-center justify-center gap-2 bg-[#151522] hover:bg-[#1E1E2E] border border-[#2A2A3C] text-white px-6 py-4 rounded-2xl font-semibold transition-all cursor-pointer"
              >
                <Play fill="currentColor" size={16} className="text-brand-secondary" />
                <span>Explore Atomic Habits Path</span>
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="w-full space-y-10"
          >
            {/* Top Status Bar */}
            <div className="flex flex-col sm:flex-row justify-between sm:items-end gap-4">
              <div>
                <div className="text-xs font-semibold text-brand-secondary mb-1 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-brand-secondary animate-pulse" />
                  <span>HYBRID AI CONTROL PLANE &bull; GEMMA 4 (LOCAL) + GEMINI 3.7 (CLOUD)</span>
                </div>
                <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">Active Learning Hub</h2>
                <p className="text-xs text-text-muted">
                  Adaptive profile synchronizing cognitive responses locally with encrypted on-device storage.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  href="/scan"
                  className="flex items-center gap-2 bg-gradient-to-r from-brand-primary to-brand-secondary text-white px-5 py-2.5 rounded-2xl text-xs font-bold shadow-[0_0_20px_rgba(124,92,255,0.3)] hover:brightness-110 transition-all cursor-pointer"
                >
                  <Camera size={16} />
                  <span>Scan New Book</span>
                </Link>

                <div className="flex items-center gap-3 bg-[#151522] px-4 py-2 rounded-2xl border border-[#2A2A3C]">
                  <div className="flex flex-col text-right">
                    <span className="text-xs font-bold text-white">Encrypted Sync</span>
                    <span className="text-[10px] text-brand-accent">On-Device State</span>
                  </div>
                  <div className="w-8 h-5 bg-brand-accent/20 rounded-full flex items-center p-0.5 cursor-pointer">
                    <div className="w-4 h-4 bg-brand-accent rounded-full translate-x-3 shadow-md" />
                  </div>
                </div>
              </div>
            </div>

            {/* Featured Continue Learning Hero */}
            {activeFeaturedBook && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-panel p-6 md:p-8 rounded-3xl md:col-span-2 relative overflow-hidden border border-[#2A2A3C] flex flex-col justify-between">
                  <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                    <BookOpen size={160} className="text-brand-primary" />
                  </div>

                  <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30 uppercase tracking-wider font-bold">
                        Active Masterclass
                      </span>
                      <span className="text-xs text-text-muted">{activeFeaturedBook.category}</span>
                    </div>

                    <h3 className="text-2xl md:text-3xl font-extrabold mb-1">
                      {activeFeaturedBook.title}
                    </h3>
                    <div className="text-xs text-text-muted mb-4">by {activeFeaturedBook.author}</div>

                    <div className="bg-[#151522] p-3.5 rounded-2xl border border-[#2A2A3C]/70 mb-6 max-w-xl">
                      <div className="text-[10px] uppercase font-bold text-brand-primary tracking-wider mb-1">
                        Core Mental Model
                      </div>
                      <div className="text-xs text-gray-200 font-medium italic">
                        &ldquo;{activeFeaturedBook.coreThesis}&rdquo;
                      </div>
                    </div>

                    <div className="flex items-center gap-6 mb-6">
                      <div>
                        <div className="text-3xl font-extrabold text-white">
                          {activeFeaturedBook.knowledgeGraph.concepts.length}
                        </div>
                        <div className="text-[11px] text-text-muted">Mental Models</div>
                      </div>
                      <div className="h-8 w-px bg-[#2A2A3C]" />
                      <div>
                        <div className="text-3xl font-extrabold text-brand-accent">
                          {activeFeaturedBook.habits.length}
                        </div>
                        <div className="text-[11px] text-text-muted">Action Habits</div>
                      </div>
                    </div>

                    <Link
                      href={`/books/${activeFeaturedBook.id}`}
                      className="inline-flex items-center gap-2 bg-white text-black px-6 py-3 rounded-2xl font-bold text-xs hover:bg-gray-200 transition-all shadow-lg cursor-pointer"
                    >
                      <span>Continue Masterpath</span>
                      <ChevronRight size={16} />
                    </Link>
                  </div>
                </div>

                {/* Adaptive Profile Quick Visual Card */}
                <div className="glass-panel p-6 rounded-3xl flex flex-col justify-between border border-[#2A2A3C]">
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-xs font-bold text-text-muted uppercase tracking-wider">
                        Response Patterns
                      </h3>
                      <span className="text-[10px] font-mono text-brand-secondary font-bold">Gemma 4 Local</span>
                    </div>

                    <div className="space-y-3.5">
                      <ProfileBar label="Visual Diagrams" value={profile.visualResponse} color="bg-brand-primary" />
                      <ProfileBar label="Concrete Examples" value={profile.exampleResponse} color="bg-brand-secondary" />
                      <ProfileBar label="Habit Practice" value={profile.practicalResponse} color="bg-brand-accent" />
                      <ProfileBar label="Socratic Dialogue" value={profile.conversationResponse} color="bg-brand-warning" />
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#2A2A3C]/70 text-[11px] text-text-muted flex items-center justify-between">
                    <span>Abstraction Tolerance</span>
                    <span className="font-mono text-white font-bold">{profile.abstractionTolerance}%</span>
                  </div>
                </div>
              </div>
            )}

            {/* Interactive Knowledge Map */}
            {mapNodes.length > 0 && (
              <div>
                <KnowledgeMap
                  nodes={mapNodes}
                  bookId={activeFeaturedBook?.id}
                  bookTitle={activeFeaturedBook?.title}
                />
              </div>
            )}

            {/* Cognitive Profile & Alignment Radar */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7">
                <LearningProfileComponent
                  profile={profile}
                  onUpdateProfile={(up) => setProfile(up)}
                />
              </div>
              <div className="lg:col-span-5">
                <CognitiveAlignmentRadar
                  profile={profile}
                />
              </div>
            </div>

            {/* Mastery Trajectory Roadmap */}
            <div>
              <TrajectoryRoadmap
                books={scannedBooks}
                activeBookId={activeFeaturedBook?.id}
              />
            </div>
          </motion.div>
        )}
      </main>

      <DeveloperPanel />
    </div>
  );
}

function ProfileBar({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-300">{label}</span>
        <span className="font-mono text-text-muted font-bold">{value}%</span>
      </div>
      <div className="h-2 w-full bg-[#1E1E2E] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all`} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}
