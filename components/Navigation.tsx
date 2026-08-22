'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Brain, 
  Sparkles, 
  Network, 
  Camera, 
  Layers, 
  Activity, 
  BookOpen, 
  Terminal,
  Cpu
} from 'lucide-react';
import { useLearnStore } from '@/lib/store';

export default function Navigation() {
  const pathname = usePathname();
  const { scannedBooks, activeBookId, setActiveBook, profile } = useLearnStore();

  const activeBook = scannedBooks.find((b) => b.id === activeBookId) || scannedBooks[0];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[#2A2A3C] bg-[#0A0A12]/90 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-brand-primary via-[#6842FF] to-brand-secondary p-0.5 shadow-[0_0_16px_rgba(124,92,255,0.4)] group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-[#0B0B14] rounded-[14px] flex items-center justify-center">
              <Brain size={20} className="text-brand-secondary" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base font-extrabold text-white tracking-tight">
                Learn<span className="text-brand-secondary">OS</span>
              </span>
              <span className="text-[9px] font-mono px-1.5 py-0.2 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 font-bold uppercase">
                Hybrid AI
              </span>
            </div>
            <p className="text-[10px] text-text-muted hidden sm:block">
              Gemma 4 &bull; Gemini 3.7 Control Plane
            </p>
          </div>
        </Link>

        {/* Center Nav Links */}
        <nav className="hidden md:flex items-center gap-1 bg-[#121220] p-1 rounded-2xl border border-[#2A2A3C]">
          <Link
            href="/"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all ${
              pathname === '/'
                ? 'bg-brand-primary text-white shadow-md'
                : 'text-text-muted hover:text-white'
            }`}
          >
            Dashboard & Map
          </Link>

          {activeBook && (
            <Link
              href={`/books/${activeBook.id}`}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
                pathname.startsWith('/books')
                  ? 'bg-brand-primary text-white shadow-md'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <BookOpen size={13} />
              <span className="max-w-[120px] truncate">{activeBook.title}</span>
            </Link>
          )}

          <Link
            href="/architecture"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              pathname === '/architecture'
                ? 'bg-brand-primary text-white shadow-md'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Network size={13} />
            <span>Architecture</span>
          </Link>

          <Link
            href="/scan"
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all flex items-center gap-1.5 ${
              pathname === '/scan'
                ? 'bg-brand-primary text-white shadow-md'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Camera size={13} />
            <span>Scan Book</span>
          </Link>
        </nav>

        {/* Right Section: Status Indicator & Quick Scan */}
        <div className="flex items-center gap-3">
          {/* Active Profile Stat Pill */}
          <div className="hidden lg:flex items-center gap-2 bg-[#121220] px-3 py-1.5 rounded-xl border border-[#2A2A3C] text-xs font-mono">
            <div className="flex items-center gap-1 text-brand-secondary">
              <Sparkles size={13} />
              <span>Visual: {profile?.visualResponse || 88}%</span>
            </div>
            <span className="text-gray-600">|</span>
            <span className="text-text-muted">Gemma Ready</span>
          </div>

          <Link
            href="/scan"
            className="hidden sm:flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs shadow-[0_0_14px_rgba(124,92,255,0.3)] hover:brightness-110 transition-all cursor-pointer"
          >
            <Camera size={14} />
            <span>Scan Material</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
