export type TeachingStrategy = 
  | 'SIMPLE_EXPLANATION'
  | 'VISUAL_EXPLANATION'
  | 'REAL_WORLD_ANALOGY'
  | 'STEP_BY_STEP'
  | 'INTERACTIVE_EXAMPLE'
  | 'QUESTIONING'
  | 'PRACTICE'
  | 'QUIZ'
  | 'TEACH_BACK'
  | 'CHALLENGE'
  | 'COMPARISON'
  | 'RECAP';

export interface LearningProfile {
  userId: string;
  visualResponse: number;
  exampleResponse: number;
  practicalResponse: number;
  conversationResponse: number;
  abstractionTolerance: number;
  preferredComplexity: number; // 1-10
  confidence: number;
  updatedAt: number;
}

export interface HabitAction {
  id: string;
  title: string;
  frequency: 'daily' | 'weekly' | 'situational';
  implementationTrigger: string;
  actionStep: string;
  completed?: boolean;
}

export interface Concept {
  id: string;
  title: string;
  description: string;
  difficulty: number; // 1-10
  prerequisites: string[];
  actionHabit?: string;
  keyTakeaway?: string;
  mentalModel?: string;
  exampleScenario?: string;
}

export interface KnowledgeState {
  userId: string;
  conceptId: string;
  mastery: number; // 0-100
  confidence: number;
  misconceptions: string[];
  evidence: string[];
  lastReviewed: number;
}

export interface LearningSession {
  id: string;
  userId: string;
  topic: string;
  startedAt: number;
  completedAt?: number;
  currentConcept: string;
  mastery: number;
  bookId?: string;
}

export interface StructuredKnowledgeGraph {
  topic: string;
  bookTitle?: string;
  author?: string;
  category?: string;
  coreThesis?: string;
  concepts: Concept[];
  relationships: { source: string; target: string; type: string }[];
  suggestedHabits?: HabitAction[];
}

export interface ScannedBook {
  id: string;
  title: string;
  author: string;
  category: string;
  coverImage?: string; // Data URL or placeholder
  scannedAt: number;
  summary: string;
  coreThesis: string;
  targetAudience: string;
  knowledgeGraph: StructuredKnowledgeGraph;
  habits: HabitAction[];
  overallMastery: number;
}

export interface TeachBackEvaluation {
  concept: string;
  understanding: number;
  confidence: number;
  misconceptions: string[];
  recommended_strategy: TeachingStrategy;
  reason: string;
  feedback: string;
}

export interface LessonContent {
  conceptId: string;
  strategy: TeachingStrategy;
  title: string;
  content: string; // Markdown
  interactivePrompt?: string;
  actionChallenge?: string;
}

