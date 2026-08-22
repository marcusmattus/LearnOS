'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  Brain, 
  ArrowRight, 
  Layers, 
  Flame,
  Target
} from 'lucide-react';
import { Concept, LearningProfile } from '@/types/learnos';
import Link from 'next/link';

interface PathAlignmentGraphProps {
  concepts: Concept[];
  knowledgeStates?: Record<string, { mastery: number; confidence: number }>;
  profile: LearningProfile | null;
  bookId?: string;
  onSelectConcept?: (concept: Concept) => void;
}

export default function PathAlignmentGraph({
  concepts,
  knowledgeStates = {},
  profile,
  bookId,
  onSelectConcept,
}: PathAlignmentGraphProps) {
  const [selectedConceptId, setSelectedConceptId] = useState<string>(concepts[0]?.id || '');
  const activeConcept = concepts.find((c) => c.id === selectedConceptId) || concepts[0];

  // Helper to calculate alignment synergy score for a concept
  const calculateSynergy = (concept: Concept) => {
    if (!profile) return 80;
    const visualFit = profile.visualResponse * 0.35;
    const practicalFit = profile.practicalResponse * 0.35;
    const complexityFit = Math.max(0, 100 - Math.abs((profile.preferredComplexity || 6) * 10 - concept.difficulty * 10)) * 0.3;
    return Math.min(99, Math.round(visualFit + practicalFit + complexityFit));
  };

  return (
    <div className="bg-[#141422] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[#2A2A3C]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30 uppercase tracking-wider font-bold">
              Cognitive Path Alignment
            </span>
            <span className="text-xs text-text-muted">Dynamic Neural Sequencing</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            Learning Path Alignment Map
          </h3>
        </div>

        <div className="flex items-center gap-2 bg-[#0B0B14] px-3.5 py-1.5 rounded-xl border border-[#222238] text-xs font-mono">
          <span className="text-text-muted">Learner Fit:</span>
          <span className="text-brand-secondary font-bold">
            {profile ? `${profile.visualResponse}% Visual Affinity` : 'Calibrated'}
          </span>
        </div>
      </div>

      {/* Interactive Path Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Sequential Nodes */}
        <div className="lg:col-span-7 space-y-3">
          {concepts.map((concept, index) => {
            const state = knowledgeStates[concept.id];
            const mastery = state?.mastery || 0;
            const isSelected = selectedConceptId === concept.id;
            const synergy = calculateSynergy(concept);
            const isMastered = mastery >= 75;

            return (
              <motion.div
                key={concept.id}
                onClick={() => {
                  setSelectedConceptId(concept.id);
                  if (onSelectConcept) onSelectConcept(concept);
                }}
                whileHover={{ scale: 1.01 }}
                className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                  isSelected
                    ? 'bg-[#1C1C30] border-brand-primary shadow-[0_0_20px_rgba(124,92,255,0.25)]'
                    : 'bg-[#0B0B14] border-[#222238] hover:border-[#383852]'
                }`}
              >
                {/* Node Status Indicator */}
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center font-mono text-xs font-bold ${
                        isMastered
                          ? 'bg-brand-accent/20 text-brand-accent border border-brand-accent/30'
                          : isSelected
                          ? 'bg-brand-primary text-white shadow-md'
                          : 'bg-[#151522] text-text-muted border border-[#2A2A3C]'
                      }`}
                    >
                      {isMastered ? <CheckCircle2 size={16} /> : index + 1}
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-white leading-tight">
                        {concept.title}
                      </h4>
                      <div className="flex items-center gap-2 mt-0.5 text-[11px] text-text-muted">
                        <span>Diff {concept.difficulty}/10</span>
                        <span>&bull;</span>
                        <span className="text-brand-secondary font-mono">
                          {synergy}% Profile Fit
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right hidden sm:block">
                      <div className="text-[10px] font-mono text-text-muted uppercase">
                        Mastery
                      </div>
                      <div className="text-xs font-mono font-bold text-brand-accent">
                        {mastery}%
                      </div>
                    </div>

                    <div className="w-12 bg-white/5 rounded-full h-1.5 hidden sm:block">
                      <div
                        className="bg-brand-accent h-full rounded-full transition-all"
                        style={{ width: `${mastery}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Right: Selected Node Alignment Inspector */}
        <div className="lg:col-span-5 bg-[#0B0B14] rounded-2xl border border-[#222238] p-5 flex flex-col justify-between">
          {activeConcept ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-brand-primary font-bold">
                  Concept Alignment Detail
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30">
                  {calculateSynergy(activeConcept)}% Synergy Match
                </span>
              </div>

              <div>
                <h4 className="text-base font-bold text-white">
                  {activeConcept.title}
                </h4>
                <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                  {activeConcept.description}
                </p>
              </div>

              {activeConcept.mentalModel && (
                <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 space-y-0.5">
                  <div className="text-[10px] uppercase font-bold text-brand-primary tracking-wider">
                    Core Mental Model
                  </div>
                  <div className="text-xs text-white font-medium">
                    {activeConcept.mentalModel}
                  </div>
                </div>
              )}

              {activeConcept.actionHabit && (
                <div className="p-3 rounded-xl bg-brand-accent/10 border border-brand-accent/30 space-y-0.5">
                  <div className="text-[10px] uppercase font-bold text-brand-accent tracking-wider">
                    Implementation Action
                  </div>
                  <div className="text-xs text-white font-medium">
                    {activeConcept.actionHabit}
                  </div>
                </div>
              )}

              {/* Action Link */}
              <Link
                href={`/learn/${encodeURIComponent(activeConcept.id)}${bookId ? `?bookId=${bookId}` : ''}`}
                className="w-full mt-4 py-3 px-4 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs rounded-xl transition shadow-[0_0_20px_rgba(124,92,255,0.3)] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Launch Adaptive Lesson</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
