'use client';

import { motion } from 'motion/react';
import { Database, Server, Smartphone, Cloud, ArrowRight, Activity, Shield, Users } from 'lucide-react';
import Link from 'next/link';

export default function ArchitecturePage() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="flex items-center justify-between px-8 py-6 border-b border-[#2A2A3C] glass-panel">
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xl font-bold hover:text-brand-primary transition-colors">
            LearnOS
          </Link>
          <span className="text-text-muted">/</span>
          <span className="text-text-muted">Architecture</span>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-5xl mx-auto w-full">
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold mb-4">Hybrid AI Architecture</h1>
          <p className="text-lg text-text-muted max-w-2xl mx-auto">
            LearnOS uses a hybrid intelligence plane. Heavy reasoning, content extraction, and complex generation run on Gemini 3.7 Flash in the cloud. Privacy-sensitive learner state updates and fast adaptation decisions run on a local Gemma 4 model abstraction.
          </p>
        </div>

        <div className="glass-panel p-10 rounded-2xl flex flex-col items-center">
          <div className="bg-brand-primary/20 text-brand-primary px-6 py-2 rounded-full font-bold mb-8">
            LEARNOS INTELLIGENCE ENGINE
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 w-full max-w-4xl relative">
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-[#2A2A3C] to-transparent hidden md:block" />

            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-[#47D79E]/10 rounded-2xl flex items-center justify-center border border-[#47D79E]/30 shadow-[0_0_30px_rgba(71,215,158,0.1)]">
                <Smartphone size={32} className="text-[#47D79E]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#47D79E] mb-2">GEMMA 4 LOCAL</h2>
                <p className="text-sm text-text-muted h-10">Privacy-first local intelligence</p>
              </div>
              <ul className="text-left space-y-3 w-full bg-surface p-6 rounded-xl border border-[#2A2A3C]">
                <li className="flex items-center gap-3"><Shield size={16} className="text-[#47D79E]"/> Local Profile State</li>
                <li className="flex items-center gap-3"><Activity size={16} className="text-[#47D79E]"/> Fast Adaptation Signals</li>
                <li className="flex items-center gap-3"><Users size={16} className="text-[#47D79E]"/> Confusion Detection</li>
                <li className="flex items-center gap-3"><Database size={16} className="text-[#47D79E]"/> Secure On-Device Storage</li>
              </ul>
            </div>

            <div className="flex flex-col items-center text-center space-y-6">
              <div className="w-20 h-20 bg-[#7C5CFF]/10 rounded-2xl flex items-center justify-center border border-[#7C5CFF]/30 shadow-[0_0_30px_rgba(124,92,255,0.1)]">
                <Cloud size={32} className="text-[#7C5CFF]" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-[#7C5CFF] mb-2">GEMINI 3.7 FLASH</h2>
                <p className="text-sm text-text-muted h-10">Cloud multimodal reasoning</p>
              </div>
              <ul className="text-left space-y-3 w-full bg-surface p-6 rounded-xl border border-[#2A2A3C]">
                <li className="flex items-center gap-3"><Server size={16} className="text-[#7C5CFF]"/> Content Extraction</li>
                <li className="flex items-center gap-3"><Activity size={16} className="text-[#7C5CFF]"/> Knowledge Graph Gen</li>
                <li className="flex items-center gap-3"><Users size={16} className="text-[#7C5CFF]"/> Deep Teach-Back Eval</li>
                <li className="flex items-center gap-3"><Database size={16} className="text-[#7C5CFF]"/> Adaptive Lesson Gen</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex items-center justify-center gap-4 text-text-muted">
            <span>Learner Feedback</span>
            <ArrowRight size={16} />
            <div className="bg-[#1E1E2E] px-4 py-1 rounded border border-[#2A2A3C]">Adaptive Engine</div>
            <ArrowRight size={16} />
            <span>Updated Lesson</span>
          </div>
        </div>

      </main>
    </div>
  );
}
