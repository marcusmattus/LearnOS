'use client';

import React from 'react';
import { motion } from 'motion/react';
import { 
  CheckCircle2, 
  Circle, 
  Sparkles, 
  ArrowRight, 
  Target, 
  Flag,
  Award,
  Zap
} from 'lucide-react';
import { ScannedBook, Concept } from '@/types/learnos';
import Link from 'next/link';

interface TrajectoryRoadmapProps {
  books: ScannedBook[];
  activeBookId?: string;
  onSelectBook?: (bookId: string) => void;
}

export default function TrajectoryRoadmap({
  books,
  activeBookId,
  onSelectBook,
}: TrajectoryRoadmapProps) {
  const currentActiveBook = books.find((b) => b.id === activeBookId) || books[0];

  return (
    <div className="bg-[#141422] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-[#2A2A3C]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wider font-bold">
              Cognitive Trajectory
            </span>
            <span className="text-xs text-text-muted">Mastery Milestones & Lifelong Path</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            Self-Help Mastery Trajectory
          </h3>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-text-muted">
          <Award size={14} className="text-brand-accent" />
          <span>{books.length} Books Synchronized</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {books.map((book, index) => {
          const isSelected = book.id === activeBookId;
          const conceptsCount = book.knowledgeGraph.concepts.length;
          const habitsCount = book.habits.length;

          return (
            <motion.div
              key={book.id}
              whileHover={{ y: -3 }}
              className={`p-5 rounded-2xl border transition-all flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#18182C] border-brand-primary shadow-[0_0_20px_rgba(124,92,255,0.25)]'
                  : 'bg-[#0B0B14] border-[#222238] hover:border-[#383852]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-brand-secondary font-bold">
                    Milestone 0{index + 1}
                  </span>
                  <span className="text-[10px] text-text-muted">{book.category}</span>
                </div>

                <h4 className="text-base font-bold text-white leading-tight mb-1">
                  {book.title}
                </h4>
                <div className="text-xs text-text-muted mb-3">by {book.author}</div>

                <p className="text-xs text-gray-300 line-clamp-2 leading-relaxed mb-4">
                  {book.summary}
                </p>
              </div>

              <div className="space-y-3 pt-3 border-t border-[#222238]">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-text-muted">
                    {conceptsCount} Mental Models &bull; {habitsCount} Habits
                  </span>
                  <span className="text-brand-accent font-bold">
                    {book.overallMastery || 25}%
                  </span>
                </div>

                <Link
                  href={`/books/${book.id}`}
                  className="w-full py-2.5 px-3 rounded-xl bg-[#151522] hover:bg-[#1E1E30] border border-[#2A2A3C] text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                >
                  <span>Explore Trajectory</span>
                  <ArrowRight size={13} />
                </Link>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
