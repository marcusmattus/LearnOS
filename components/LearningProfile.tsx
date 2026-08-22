'use client';

import React from 'react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { Brain, Sparkles, Sliders, ShieldCheck, Zap, Activity } from 'lucide-react';
import { LearningProfile as LearningProfileType } from '@/types/learnos';
import { devLog } from '@/components/DeveloperPanel';

interface LearningProfileProps {
  profile: LearningProfileType | null;
  onUpdateProfile?: (updated: LearningProfileType) => void;
}

const DEFAULT_PROFILE: LearningProfileType = {
  userId: 'guest',
  visualResponse: 88,
  exampleResponse: 82,
  practicalResponse: 78,
  conversationResponse: 70,
  abstractionTolerance: 55,
  preferredComplexity: 6,
  confidence: 65,
  updatedAt: 0,
};

export default function LearningProfileComponent({
  profile,
  onUpdateProfile,
}: LearningProfileProps) {
  const p = profile || DEFAULT_PROFILE;

  const radarData = [
    { subject: 'Visual Diagramming', value: p.visualResponse, fullMark: 100 },
    { subject: 'Real-World Analogies', value: p.exampleResponse, fullMark: 100 },
    { subject: 'Actionable Micro-Habits', value: p.practicalResponse, fullMark: 100 },
    { subject: 'Socratic Dialogue', value: p.conversationResponse, fullMark: 100 },
    { subject: 'Abstraction Tolerance', value: p.abstractionTolerance, fullMark: 100 },
  ];

  const handleSliderChange = (key: keyof LearningProfileType, val: number) => {
    if (!onUpdateProfile) return;
    const updated: LearningProfileType = {
      ...p,
      [key]: val,
      updatedAt: Date.now(),
    };
    onUpdateProfile(updated);
    devLog({
      model: 'GEMMA 4 LOCAL',
      task: 'Update Learning Profile Vector',
      latency: 2,
      details: { key, newValue: val },
    });
  };

  return (
    <div className="bg-[#141422] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-[#2A2A3C]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wider font-bold">
              Cognitive Profile Matrix
            </span>
            <span className="text-xs text-text-muted">Gemma 4 Local State</span>
          </div>
          <h3 className="text-xl font-bold text-white tracking-tight">
            Dynamic Adaptive Profile
          </h3>
        </div>

        <div className="flex items-center gap-3 bg-[#0B0B14] px-4 py-2 rounded-2xl border border-[#222238]">
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono text-text-muted">Profile Confidence</div>
            <div className="text-base font-extrabold text-brand-secondary font-mono">
              {p.confidence ?? 65}%
            </div>
          </div>
          <div className="w-8 h-8 rounded-xl bg-brand-secondary/15 border border-brand-secondary/30 flex items-center justify-center text-brand-secondary">
            <ShieldCheck size={16} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Radar Chart */}
        <div className="lg:col-span-6 h-[280px] w-full flex items-center justify-center bg-[#0B0B14] rounded-2xl p-2 border border-[#222238]">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
              <PolarGrid stroke="#2A2A3E" strokeDasharray="3 3" />
              <PolarAngleAxis 
                dataKey="subject" 
                tick={{ fill: '#A0A0B8', fontSize: 10, fontWeight: 500 }} 
              />
              <PolarRadiusAxis 
                angle={30} 
                domain={[0, 100]} 
                tick={{ fill: '#60607A', fontSize: 9 }} 
                stroke="#222236" 
              />
              <Radar
                name="Learner Preference"
                dataKey="value"
                stroke="#7C5CFF"
                fill="#7C5CFF"
                fillOpacity={0.5}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#12121E',
                  borderColor: '#2A2A3C',
                  borderRadius: '12px',
                  color: '#FFFFFF',
                  fontSize: '12px',
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Sliders for Interactive Adaptation */}
        <div className="lg:col-span-6 space-y-3.5 bg-[#0B0B14] p-5 rounded-2xl border border-[#222238]">
          <div className="flex items-center justify-between text-xs font-mono text-text-muted pb-1 border-b border-[#222238]">
            <span className="flex items-center gap-1.5 text-white font-bold">
              <Sliders size={13} className="text-brand-secondary" />
              <span>Real-time Response Sliders</span>
            </span>
            <span className="text-[10px] text-brand-secondary font-semibold">Live Calibrated</span>
          </div>

          {/* Visual Response */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">Visual Diagram Affinity</span>
              <span className="font-mono text-brand-primary font-bold">{p.visualResponse}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={p.visualResponse}
              onChange={(e) => handleSliderChange('visualResponse', Number(e.target.value))}
              className="w-full h-1.5 bg-[#1C1C2E] rounded-lg appearance-none cursor-pointer accent-brand-primary"
            />
          </div>

          {/* Example / Analogy Response */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">Real-World Analogy Affinity</span>
              <span className="font-mono text-brand-secondary font-bold">{p.exampleResponse}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={p.exampleResponse}
              onChange={(e) => handleSliderChange('exampleResponse', Number(e.target.value))}
              className="w-full h-1.5 bg-[#1C1C2E] rounded-lg appearance-none cursor-pointer accent-brand-secondary"
            />
          </div>

          {/* Practical Response */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">Actionable Habit Bias</span>
              <span className="font-mono text-brand-accent font-bold">{p.practicalResponse}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={p.practicalResponse}
              onChange={(e) => handleSliderChange('practicalResponse', Number(e.target.value))}
              className="w-full h-1.5 bg-[#1C1C2E] rounded-lg appearance-none cursor-pointer accent-brand-accent"
            />
          </div>

          {/* Abstraction Tolerance */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-gray-300">Abstraction Tolerance</span>
              <span className="font-mono text-brand-warning font-bold">{p.abstractionTolerance}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={p.abstractionTolerance}
              onChange={(e) => handleSliderChange('abstractionTolerance', Number(e.target.value))}
              className="w-full h-1.5 bg-[#1C1C2E] rounded-lg appearance-none cursor-pointer accent-brand-warning"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export const LearningProfile = LearningProfileComponent;
