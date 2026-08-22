export type StrategyType = 
  | 'SIMPLE_EXPLANATION'
  | 'VISUAL_EXPLANATION'
  | 'REAL_WORLD_ANALOGY'
  | 'STEP_BY_STEP'
  | 'INTERACTIVE_EXAMPLE'
  | 'QUESTIONING'
  | 'TEACH_BACK'
  | 'PRACTICE'
  | 'QUIZ'
  | 'CHALLENGE'
  | 'COMPARISON'
  | 'RECAP';

export interface ConceptNode {
  id: string;
  title: string;
  description: string;
  mastery: number;
  confidence: number;
  prerequisites: string[];
  misconceptions: string[];
  mentalModel?: string;
  keyTakeaway?: string;
  actionHabit?: string;
  difficulty?: number;
}

export interface KnowledgeGraph {
  topic: string;
  concepts: ConceptNode[];
  bookTitle?: string;
  author?: string;
  category?: string;
  coreThesis?: string;
}

export interface AIExecutionLog {
  id: string;
  timestamp: string;
  targetModel: 'Gemini 3.7 Flash' | 'Gemma 4 (Local)' | 'SYSTEM';
  task: string;
  strategy?: StrategyType;
  latencyMs: number;
  reasoning: string;
  details?: Record<string, any>;
}

export * from './learnos';
