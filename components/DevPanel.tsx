'use client';

import React, { useState, useEffect } from 'react';
import { 
  Terminal, 
  X, 
  ChevronUp, 
  ChevronDown, 
  Activity, 
  Cpu, 
  Sparkles, 
  Copy, 
  Check, 
  Trash2 
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AIExecutionLog } from '@/types/index';

export type LogEntry = {
  id: string;
  timestamp: Date | string;
  model: 'GEMINI 3.7 FLASH' | 'GEMMA 4 LOCAL' | 'SYSTEM' | 'Gemini 3.7 Flash' | 'Gemma 4 (Local)';
  task: string;
  latency?: number;
  latencyMs?: number;
  strategy?: string;
  reasoning?: string;
  details?: Record<string, any>;
};

let logListeners: ((log: LogEntry) => void)[] = [];

export const devLog = (entry: Omit<LogEntry, 'id' | 'timestamp'>) => {
  const log: LogEntry = {
    ...entry,
    id: Math.random().toString(36).substring(7),
    timestamp: new Date(),
  };
  logListeners.forEach((listener) => listener(log));
};

export default function DevPanel() {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [logs, setLogs] = useState<LogEntry[]>([
    {
      id: 'init-gemma',
      timestamp: new Date(),
      model: 'GEMMA 4 LOCAL',
      task: 'Initialize Local Cognitive Profile & Graph Vector State',
      latency: 4,
      details: { status: 'Ready', runtime: 'On-Device Edge Engine', profileConfidence: '65%' }
    },
    {
      id: 'init-gemini',
      timestamp: new Date(),
      model: 'GEMINI 3.7 FLASH',
      task: 'Cloud Knowledge Distillation & Multimodal Reasoning Ready',
      latency: 140,
      details: { status: 'Connected', streaming: true, multimodalActive: true }
    }
  ]);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    const listener = (log: LogEntry) => {
      setLogs((prev) => [log, ...prev].slice(0, 50));
    };
    logListeners.push(listener);
    return () => {
      logListeners = logListeners.filter((l) => l !== listener);
    };
  }, []);

  const handleCopy = (log: LogEntry) => {
    navigator.clipboard.writeText(JSON.stringify(log, null, 2));
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    setLogs([]);
  };

  if (!isOpen) {
    return (
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-4 right-4 bg-[#141424] hover:bg-[#1A1A30] text-brand-secondary p-3.5 rounded-full shadow-[0_0_20px_rgba(56,239,125,0.25)] border border-brand-secondary/40 transition-all z-50 flex items-center gap-2 group cursor-pointer"
        title="Open Hybrid AI Dev Observability Panel"
      >
        <Terminal size={18} className="group-hover:rotate-12 transition-transform" />
        <span className="text-xs font-mono font-bold hidden sm:inline">AI Dev Panel</span>
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-secondary opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-secondary"></span>
        </span>
      </button>
    );
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 50, opacity: 0, scale: 0.95 }}
        animate={{ y: 0, opacity: 1, scale: 1 }}
        exit={{ y: 50, opacity: 0, scale: 0.95 }}
        className={`fixed right-4 z-50 bg-[#0B0B12] border border-[#2A2A3C] shadow-2xl flex flex-col transition-all ${
          isMinimized 
            ? 'bottom-4 h-14 w-80 rounded-2xl' 
            : 'bottom-4 h-[440px] w-[95vw] sm:w-[480px] max-w-[480px] rounded-2xl overflow-hidden'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-3.5 border-b border-[#2A2A3C] bg-[#151524]">
          <div className="flex items-center gap-2 text-xs font-mono text-white font-bold">
            <div className="p-1 rounded bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/30">
              <Activity size={13} />
            </div>
            <span>Hybrid AI Control Plane Logs</span>
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-brand-primary/20 text-brand-primary font-normal">
              {logs.length} events
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isMinimized && (
              <button 
                onClick={handleClear}
                title="Clear Logs"
                className="text-text-muted hover:text-red-400 p-1 transition-colors"
              >
                <Trash2 size={14} />
              </button>
            )}
            <button 
              onClick={() => setIsMinimized(!isMinimized)} 
              className="text-text-muted hover:text-white p-1 transition-colors"
            >
              {isMinimized ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            <button 
              onClick={() => setIsOpen(false)} 
              className="text-text-muted hover:text-white p-1 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Log Entries */}
        {!isMinimized && (
          <div className="flex-1 overflow-y-auto p-3 font-mono text-xs space-y-2.5 bg-[#09090F]">
            {logs.length === 0 ? (
              <div className="text-text-muted text-center py-16 flex flex-col items-center gap-2">
                <Cpu size={24} className="opacity-40" />
                <span>No hybrid execution events recorded yet.</span>
              </div>
            ) : (
              logs.map((log) => {
                const modelStr = String(log.model).toUpperCase();
                const isGemini = modelStr.includes('GEMINI');
                const isGemma = modelStr.includes('GEMMA');
                const latency = log.latency ?? log.latencyMs;

                return (
                  <div 
                    key={log.id} 
                    className={`border rounded-xl p-3 relative transition-all ${
                      isGemini 
                        ? 'bg-[#121020] border-brand-primary/40 shadow-[0_0_12px_rgba(124,92,255,0.1)]' 
                        : isGemma 
                        ? 'bg-[#0E1715] border-brand-secondary/40 shadow-[0_0_12px_rgba(56,239,125,0.1)]' 
                        : 'bg-[#151522] border-[#2A2A3C]'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1.5">
                      <div className="flex items-center gap-2">
                        <span 
                          className={`font-bold px-2 py-0.5 rounded text-[10px] uppercase tracking-wider ${
                            isGemini 
                              ? 'bg-brand-primary/20 text-brand-primary border border-brand-primary/40' 
                              : isGemma 
                              ? 'bg-brand-secondary/20 text-brand-secondary border border-brand-secondary/40' 
                              : 'bg-gray-800 text-gray-300'
                          }`}
                        >
                          {log.model}
                        </span>
                        {log.strategy && (
                          <span className="text-[10px] text-brand-accent font-semibold">
                            [{log.strategy}]
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        {latency !== undefined && (
                          <span className={`text-[10px] font-bold ${
                            latency < 20 ? 'text-brand-secondary' : 'text-brand-primary'
                          }`}>
                            {latency}ms
                          </span>
                        )}
                        <button
                          onClick={() => handleCopy(log)}
                          className="text-text-muted hover:text-white p-0.5"
                          title="Copy JSON"
                        >
                          {copiedId === log.id ? <Check size={12} className="text-brand-secondary" /> : <Copy size={12} />}
                        </button>
                      </div>
                    </div>

                    <div className="text-gray-100 font-semibold text-xs mb-1">
                      {log.task}
                    </div>

                    {log.reasoning && (
                      <div className="text-[11px] text-gray-300 italic mb-1.5 bg-black/30 p-1.5 rounded">
                        &ldquo;{log.reasoning}&rdquo;
                      </div>
                    )}

                    {log.details && Object.keys(log.details).length > 0 && (
                      <div className="text-text-muted pl-2.5 border-l-2 border-[#2A2A3C] space-y-0.5 mt-1 text-[10px]">
                        {Object.entries(log.details).map(([k, v]) => (
                          <div key={k} className="truncate">
                            <span className="text-gray-400 font-medium">{k}:</span>{' '}
                            <span className="text-gray-200">
                              {typeof v === 'object' ? JSON.stringify(v) : String(v)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}
      </motion.div>
    </AnimatePresence>
  );
}

// Re-export as DeveloperPanel for complete compatibility
export const DeveloperPanel = DevPanel;
