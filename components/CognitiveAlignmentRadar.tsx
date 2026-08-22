'use client';

import React from 'react';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer, 
  Tooltip,
  Legend 
} from 'recharts';
import { LearningProfile } from '@/types/learnos';
import { Brain, Sparkles, Activity } from 'lucide-react';

interface CognitiveAlignmentRadarProps {
  profile: LearningProfile | null;
  pathDemand?: {
    visualDemand: number;
    analogyDemand: number;
    practicalDemand: number;
    conversationDemand: number;
    abstractionDemand: number;
  };
}

export default function CognitiveAlignmentRadar({
  profile,
  pathDemand = {
    visualDemand: 85,
    analogyDemand: 75,
    practicalDemand: 90,
    conversationDemand: 65,
    abstractionDemand: 50,
  },
}: CognitiveAlignmentRadarProps) {
  const p = profile || {
    visualResponse: 91,
    exampleResponse: 82,
    practicalResponse: 79,
    conversationResponse: 72,
    abstractionTolerance: 51,
  };

  const data = [
    { subject: 'Visual Mapping', Learner: p.visualResponse, PathDemand: pathDemand.visualDemand },
    { subject: 'Analogies & Metaphors', Learner: p.exampleResponse, PathDemand: pathDemand.analogyDemand },
    { subject: 'Action Habits', Learner: p.practicalResponse, PathDemand: pathDemand.practicalDemand },
    { subject: 'Socratic Dialogue', Learner: p.conversationResponse, PathDemand: pathDemand.conversationDemand },
    { subject: 'Abstract Theory', Learner: p.abstractionTolerance, PathDemand: pathDemand.abstractionDemand },
  ];

  // Calculate synergy index (0-100%)
  const synergyScore = Math.round(
    100 -
      data.reduce((acc, curr) => acc + Math.abs(curr.Learner - curr.PathDemand), 0) /
        (data.length * 2)
  );

  return (
    <div className="bg-[#141422] border border-[#2A2A3C] rounded-3xl p-6 md:p-8 shadow-2xl space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pb-4 border-b border-[#2A2A3C]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wider font-bold">
              Cognitive Synergy
            </span>
            <span className="text-xs text-text-muted">Learner Affinity vs Path Demands</span>
          </div>
          <h3 className="text-lg font-bold text-white">
            Cognitive Alignment Radar
          </h3>
        </div>

        <div className="flex items-center gap-3 bg-[#0B0B14] px-3.5 py-1.5 rounded-xl border border-[#222238]">
          <div className="text-right">
            <div className="text-[10px] uppercase font-mono text-text-muted">Path Synergy</div>
            <div className="text-sm font-extrabold text-brand-secondary font-mono">
              {synergyScore}% Fit
            </div>
          </div>
          <div className="w-7 h-7 rounded-lg bg-brand-secondary/15 border border-brand-secondary/30 flex items-center justify-center text-brand-secondary">
            <Activity size={14} />
          </div>
        </div>
      </div>

      <div className="h-[280px] w-full flex items-center justify-center bg-[#0B0B14] rounded-2xl p-2 border border-[#222238]">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
            <PolarGrid stroke="#2A2A3E" strokeDasharray="3 3" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: '#A0A0B8', fontSize: 10, fontWeight: 500 }} 
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={{ fill: '#60607A', fontSize: 8 }} 
              stroke="#222236" 
            />
            <Radar
              name="Learner Preference"
              dataKey="Learner"
              stroke="#7C5CFF"
              fill="#7C5CFF"
              fillOpacity={0.4}
            />
            <Radar
              name="Path Demand"
              dataKey="PathDemand"
              stroke="#38EF7D"
              fill="#38EF7D"
              fillOpacity={0.2}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#12121E',
                borderColor: '#2A2A3C',
                borderRadius: '12px',
                color: '#FFFFFF',
                fontSize: '11px',
              }}
            />
            <Legend 
              wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} 
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
