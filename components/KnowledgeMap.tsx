'use client';

import React, { useState, useMemo } from 'react';
import { ConceptNode } from '@/types/index';
import { 
  Sparkles, 
  CheckCircle2, 
  Circle, 
  Brain, 
  AlertTriangle, 
  ArrowRight, 
  ShieldCheck, 
  Target,
  LayoutGrid,
  Share2
} from 'lucide-react';
import Link from 'next/link';

type LayoutMode = 'grid' | 'organic';

interface LearningMapProps {
  nodes: ConceptNode[];
  activeConceptId?: string;
  onSelectConcept?: (conceptId: string) => void;
  bookId?: string;
  bookTitle?: string;
}

export const KnowledgeMap: React.FC<LearningMapProps> = ({
  nodes,
  activeConceptId,
  onSelectConcept,
  bookId,
  bookTitle,
}) => {
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    activeConceptId || nodes[0]?.id || ''
  );
  const [layoutMode, setLayoutMode] = useState<LayoutMode>('grid');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  // Dynamic layout coordinate engine: Grid (Staggered) vs Organic (Force-Directed)
  const nodeCoordinates = useMemo(() => {
    const total = nodes.length;
    if (total === 0) return {};

    if (layoutMode === 'grid') {
      const coords: Record<string, { x: number; y: number }> = {};
      const cols = total > 4 ? 3 : 2;
      nodes.forEach((node, index) => {
        const row = Math.floor(index / cols);
        const col = index % cols;
        const x = 110 + col * 230 + (row % 2 === 1 ? 50 : 0);
        const y = 90 + row * 150;
        coords[node.id] = { x, y };
      });
      return coords;
    }

    // Organic: Deterministic Force-Directed Graph Layout Simulation
    const width = 640;
    const height = Math.max(480, Math.ceil(total / 2) * 120);
    const cx = width / 2;
    const cy = height / 2;

    const pos: Record<string, { x: number; y: number; vx: number; vy: number }> = {};
    nodes.forEach((node, i) => {
      const angle = (i / total) * 2 * Math.PI - Math.PI / 2;
      const r = Math.min(width, height) * 0.32 + (i % 2 === 0 ? 25 : -25);
      pos[node.id] = {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle),
        vx: 0,
        vy: 0,
      };
    });

    const iterations = 80;
    for (let step = 0; step < iterations; step++) {
      // 1. Repulsion between all nodes
      for (let i = 0; i < total; i++) {
        for (let j = i + 1; j < total; j++) {
          const idA = nodes[i].id;
          const idB = nodes[j].id;
          const dx = pos[idA].x - pos[idB].x;
          const dy = pos[idA].y - pos[idB].y;
          const dist = Math.sqrt(dx * dx + dy * dy) || 1;
          const minDist = 140;
          if (dist < 280) {
            const force = (minDist * minDist) / (dist * dist + 10);
            const fx = (dx / dist) * force * 0.6;
            const fy = (dy / dist) * force * 0.6;
            pos[idA].vx += fx;
            pos[idA].vy += fy;
            pos[idB].vx -= fx;
            pos[idB].vy -= fy;
          }
        }
      }

      // 2. Attraction along prerequisite connections
      nodes.forEach((node) => {
        const prereqs = node.prerequisites || [];
        prereqs.forEach((prereqId) => {
          if (pos[prereqId] && pos[node.id]) {
            const dx = pos[prereqId].x - pos[node.id].x;
            const dy = pos[prereqId].y - pos[node.id].y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            const targetDist = 130;
            const displacement = dist - targetDist;
            const force = displacement * 0.04;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            pos[node.id].vx += fx;
            pos[node.id].vy += fy;
            pos[prereqId].vx -= fx;
            pos[prereqId].vy -= fy;
          }
        });
      });

      // 3. Center gravity & dampening + boundary constraints
      nodes.forEach((node) => {
        const p = pos[node.id];
        const gX = (cx - p.x) * 0.015;
        const gY = (cy - p.y) * 0.015;
        p.vx = (p.vx + gX) * 0.85;
        p.vy = (p.vy + gY) * 0.85;
        p.x += p.vx;
        p.y += p.vy;

        // Keep within viewport boundary
        p.x = Math.max(90, Math.min(width - 90, p.x));
        p.y = Math.max(70, Math.min(height - 70, p.y));
      });
    }

    const result: Record<string, { x: number; y: number }> = {};
    nodes.forEach((node) => {
      result[node.id] = {
        x: Math.round(pos[node.id].x),
        y: Math.round(pos[node.id].y),
      };
    });
    return result;
  }, [nodes, layoutMode]);

  const calculatedHeight = useMemo(() => {
    if (layoutMode === 'grid') {
      return Math.max(460, Math.ceil(nodes.length / 3) * 160 + 80);
    }
    return Math.max(480, Math.ceil(nodes.length / 2) * 120);
  }, [nodes.length, layoutMode]);

  return (
    <div className="bg-[#151522] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
      {/* Background Accent Gradients */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-brand-primary/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-brand-secondary/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 border-b border-[#2A2A3C] pb-5 relative z-10">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wider font-bold">
              Interactive Concept Network
            </span>
            {bookTitle && (
              <span className="text-xs text-text-muted">{bookTitle}</span>
            )}
          </div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <span>🗺️</span> Knowledge Map & Learning Path Trajectory
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Layout Mode Toggle Switch */}
          <div className="flex items-center bg-[#0B0B14] p-1 rounded-2xl border border-[#222238]" id="knowledge-map-layout-toggle">
            <button
              type="button"
              id="layout-grid-btn"
              onClick={() => setLayoutMode('grid')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-brand-primary text-white shadow-[0_0_12px_rgba(124,92,255,0.4)]'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <LayoutGrid size={13} />
              <span>Grid</span>
            </button>
            <button
              type="button"
              id="layout-organic-btn"
              onClick={() => setLayoutMode('organic')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                layoutMode === 'organic'
                  ? 'bg-brand-primary text-white shadow-[0_0_12px_rgba(124,92,255,0.4)]'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              <Share2 size={13} />
              <span>Organic</span>
            </button>
          </div>

          {/* Status Legend Indicators */}
          <div className="hidden sm:flex items-center gap-3 text-xs font-mono bg-[#0B0B14] px-3.5 py-2 rounded-2xl border border-[#222238]">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-accent inline-block shadow-[0_0_8px_#38EF7D]" /> 
              <span className="text-gray-300">Mastered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-brand-primary inline-block shadow-[0_0_8px_#7C5CFF]" /> 
              <span className="text-gray-300">In Progress</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-gray-600 inline-block" /> 
              <span className="text-text-muted">Upcoming</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Canvas Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* SVG Node Graph */}
        <div className="lg:col-span-8 bg-[#0B0B14] rounded-2xl border border-[#222238] p-4 min-h-[440px] relative overflow-x-auto">
          <svg className="w-full min-w-[640px]" style={{ height: `${calculatedHeight}px` }}>
            <defs>
              <linearGradient id="lineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#7C5CFF" stopOpacity="0.8" />
                <stop offset="100%" stopColor="#38EF7D" stopOpacity="0.8" />
              </linearGradient>
              <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="4" result="blur" />
                <feComposite in="SourceGraphic" in2="blur" operator="over" />
              </filter>
            </defs>

            {/* Connecting Pathway SVG Lines */}
            {nodes.map((node) => {
              const sourceCoord = nodeCoordinates[node.id] || { x: 100, y: 100 };
              const prereqs = node.prerequisites || [];
              return prereqs.map((prereqId) => {
                const targetCoord = nodeCoordinates[prereqId];
                if (!targetCoord) return null;

                return (
                  <g key={`${node.id}-${prereqId}`}>
                    <line
                      x1={targetCoord.x}
                      y1={targetCoord.y}
                      x2={sourceCoord.x}
                      y2={sourceCoord.y}
                      stroke="url(#lineGrad)"
                      strokeWidth="2.5"
                      strokeDasharray={node.mastery > 0 ? '0' : '6,6'}
                      className="opacity-70 transition-all duration-500"
                    />
                  </g>
                );
              });
            })}

            {/* Concept Nodes */}
            {nodes.map((node) => {
              const { x, y } = nodeCoordinates[node.id] || { x: 100, y: 100 };
              const isSelected = selectedNode?.id === node.id;
              const isMastered = node.mastery >= 75;
              const isInProgress = node.mastery > 0 && node.mastery < 75;

              let ringColor = '#3A3A52';
              if (isMastered) ringColor = '#38EF7D';
              else if (isInProgress || isSelected) ringColor = '#7C5CFF';

              return (
                <g
                  key={node.id}
                  id={`map-node-${node.id}`}
                  transform={`translate(${x}, ${y})`}
                  style={{ transition: 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}
                  onClick={() => {
                    setSelectedNodeId(node.id);
                    if (onSelectConcept) onSelectConcept(node.id);
                  }}
                  className="cursor-pointer group select-none"
                >
                  {/* Outer Glow for Selected Node */}
                  {isSelected && (
                    <circle
                      r="36"
                      fill="#7C5CFF"
                      className="opacity-25 animate-pulse"
                      filter="url(#glow)"
                    />
                  )}

                  {/* Node Base */}
                  <circle
                    r="26"
                    fill="#151522"
                    stroke={ringColor}
                    strokeWidth={isSelected ? '4' : '2.5'}
                    className="transition-all duration-300 group-hover:scale-110"
                  />

                  {/* Progress Indicator Text */}
                  <text
                    textAnchor="middle"
                    dy="4"
                    fill={isMastered ? '#38EF7D' : isSelected ? '#FFFFFF' : '#A0A0B8'}
                    fontSize="11"
                    fontWeight="bold"
                    fontFamily="monospace"
                  >
                    {isMastered ? '✓' : `${node.mastery || 0}%`}
                  </text>

                  {/* Node Title Overlay Label */}
                  <foreignObject
                    x="-80"
                    y="34"
                    width="160"
                    height="48"
                    className="text-center overflow-visible pointer-events-none"
                  >
                    <div
                      className={`text-[11px] font-semibold px-2 py-1 rounded-lg border transition-all ${
                        isSelected
                          ? 'bg-brand-primary text-white border-brand-primary shadow-[0_0_12px_rgba(124,92,255,0.4)]'
                          : 'bg-[#151522]/95 text-gray-200 border-[#2A2A3C]'
                      }`}
                    >
                      <div className="truncate">{node.title}</div>
                    </div>
                  </foreignObject>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Selected Concept Node Inspector Panel */}
        <div className="lg:col-span-4 bg-[#0B0B14] rounded-2xl border border-[#222238] p-5 flex flex-col justify-between">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-brand-primary uppercase font-bold tracking-wider">
                  Node Inspector
                </span>
                <span
                  className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                    selectedNode.mastery >= 75
                      ? 'bg-brand-accent/20 text-brand-accent border border-brand-accent/30'
                      : selectedNode.mastery > 0
                      ? 'bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30'
                      : 'bg-white/5 text-text-muted border border-white/10'
                  }`}
                >
                  {selectedNode.mastery >= 75 ? 'Mastered' : selectedNode.mastery > 0 ? 'In Progress' : 'In Learning Path'}
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-white leading-snug">
                  {selectedNode.title}
                </h3>
                <p className="text-xs text-gray-300 mt-1.5 leading-relaxed">
                  {selectedNode.description}
                </p>
              </div>

              {/* Mental Model & Action Habit if available */}
              {selectedNode.mentalModel && (
                <div className="p-3 rounded-xl bg-brand-primary/10 border border-brand-primary/30 flex items-start gap-2">
                  <Sparkles size={14} className="text-brand-primary shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[9px] uppercase font-bold text-brand-primary tracking-wider">
                      Mental Model
                    </div>
                    <div className="text-xs text-white font-medium">
                      {selectedNode.mentalModel}
                    </div>
                  </div>
                </div>
              )}

              {selectedNode.actionHabit && (
                <div className="p-3 rounded-xl bg-brand-accent/10 border border-brand-accent/30 flex items-start gap-2">
                  <Target size={14} className="text-brand-accent shrink-0 mt-0.5" />
                  <div>
                    <div className="text-[9px] uppercase font-bold text-brand-accent tracking-wider">
                      Micro-Habit
                    </div>
                    <div className="text-xs text-white font-medium">
                      {selectedNode.actionHabit}
                    </div>
                  </div>
                </div>
              )}

              {/* Progress Bar */}
              <div className="pt-2">
                <div className="flex justify-between text-xs font-mono mb-1">
                  <span className="text-text-muted">Cognitive Mastery</span>
                  <span className="text-brand-secondary font-bold">
                    {selectedNode.mastery || 0}%
                  </span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden border border-white/5">
                  <div
                    className="bg-gradient-to-r from-brand-primary via-brand-secondary to-brand-accent h-full transition-all duration-500"
                    style={{ width: `${selectedNode.mastery || 0}%` }}
                  />
                </div>
              </div>

              {/* Identified Misconceptions */}
              {selectedNode.misconceptions && selectedNode.misconceptions.length > 0 && (
                <div className="mt-2">
                  <span className="text-[10px] font-mono text-[#FFC857] uppercase font-bold block mb-1.5 flex items-center gap-1">
                    <AlertTriangle size={12} />
                    <span>Adaptive Attention Items</span>
                  </span>
                  <ul className="space-y-1.5">
                    {selectedNode.misconceptions.map((m, idx) => (
                      <li
                        key={idx}
                        className="text-[11px] bg-[#FFC857]/10 border border-[#FFC857]/20 text-[#FFC857] p-2 rounded-xl"
                      >
                        {m}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-text-muted my-auto py-12">
              Select any node on the map to inspect its mental models, prerequisites, and mastery state.
            </div>
          )}

          {selectedNode && (
            <Link
              href={`/learn/${encodeURIComponent(selectedNode.id)}${bookId ? `?bookId=${bookId}` : ''}`}
              className="w-full mt-6 py-3 px-4 bg-gradient-to-r from-brand-primary to-brand-secondary text-white font-bold text-xs rounded-2xl transition shadow-[0_0_20px_rgba(124,92,255,0.3)] hover:brightness-110 flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Launch Concept Lesson</span>
              <ArrowRight size={14} />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeMap;
