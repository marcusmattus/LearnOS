'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { LearningProfile, KnowledgeState, StructuredKnowledgeGraph, LearningSession, TeachingStrategy, ScannedBook, HabitAction } from '@/types/learnos';

const INITIAL_BOOKS: ScannedBook[] = [
  {
    id: 'atomic-habits',
    title: 'Atomic Habits',
    author: 'James Clear',
    category: 'Habits & Productivity',
    scannedAt: Date.now() - 86400000 * 2,
    summary: 'An operating manual for system-based behavior change. Small 1% improvements compound over time through identity shifts and environmental design.',
    coreThesis: 'You do not rise to the level of your goals. You fall to the level of your systems.',
    targetAudience: 'Individuals seeking sustainable routine transformation, habit consistency, and self-mastery.',
    overallMastery: 45,
    knowledgeGraph: {
      topic: 'Atomic Habits & Behavior Systems',
      bookTitle: 'Atomic Habits',
      author: 'James Clear',
      category: 'Self-Help / Habit Formation',
      coreThesis: 'Identity-based habits powered by the 4 Laws of Behavior Change produce exponential life transformations.',
      concepts: [
        {
          id: 'identity-based-habits',
          title: 'Identity-Based Habit Formation',
          description: 'True behavior change is identity change. Focus on who you wish to become rather than what you want to achieve.',
          difficulty: 4,
          prerequisites: [],
          mentalModel: 'Outcome vs Process vs Identity Layers',
          keyTakeaway: 'Every action you take is a vote for the type of person you wish to become.',
          actionHabit: 'State your identity statement before your morning routine.'
        },
        {
          id: 'four-laws-cue',
          title: '1st Law: Make It Obvious (The Cue)',
          description: 'Design the environment so positive cues are conspicuous and negative triggers are invisible.',
          difficulty: 5,
          prerequisites: ['identity-based-habits'],
          mentalModel: 'Implementation Intentions: I will [BEHAVIOR] at [TIME] in [LOCATION]',
          keyTakeaway: 'Environment design is the invisible hand shaping human behavior.',
          actionHabit: 'Habit stack: After [CURRENT HABIT], I will [NEW HABIT].'
        },
        {
          id: 'four-laws-craving',
          title: '2nd Law: Make It Attractive (The Craving)',
          description: 'Pair an action you NEED to do with an action you WANT to do using temptation bundling and dopamine anticipation.',
          difficulty: 6,
          prerequisites: ['four-laws-cue'],
          mentalModel: 'Temptation Bundling & Social Norm Priming',
          keyTakeaway: 'Desire is the engine of habit. The anticipation of reward creates dopamine release.',
          actionHabit: 'Bundle your daily workout with your favorite podcast.'
        },
        {
          id: 'four-laws-response',
          title: '3rd Law: Make It Easy (The Response)',
          description: 'Reduce friction for good habits using the 2-Minute Rule and increase friction for bad habits.',
          difficulty: 5,
          prerequisites: ['four-laws-craving'],
          mentalModel: 'The 2-Minute Rule & Friction Inversion',
          keyTakeaway: 'Optimize for starting over perfection. Standardize before you optimize.',
          actionHabit: 'Scale your new habit down to under two minutes for the first 14 days.'
        },
        {
          id: 'four-laws-reward',
          title: '4th Law: Make It Satisfying (The Reward)',
          description: 'Give immediate reinforcement to habits using visual tracking, streak protection, and immediate positive feedback.',
          difficulty: 5,
          prerequisites: ['four-laws-response'],
          mentalModel: 'The Habit Tracker & Never Miss Twice Rule',
          keyTakeaway: 'What is immediately rewarded is repeated. What is immediately punished is avoided.',
          actionHabit: 'Check off your habit tracker immediately after completing the action.'
        }
      ],
      relationships: [
        { source: 'identity-based-habits', target: 'four-laws-cue', type: 'foundation' },
        { source: 'four-laws-cue', target: 'four-laws-craving', type: 'sequence' },
        { source: 'four-laws-craving', target: 'four-laws-response', type: 'sequence' },
        { source: 'four-laws-response', target: 'four-laws-reward', type: 'sequence' }
      ]
    },
    habits: [
      {
        id: 'h1',
        title: 'Morning Habit Stack',
        frequency: 'daily',
        implementationTrigger: 'After I pour my first cup of coffee',
        actionStep: 'I will write down my #1 critical priority for the day.',
        completed: true
      },
      {
        id: 'h2',
        title: 'Two-Minute Movement Rule',
        frequency: 'daily',
        implementationTrigger: 'When I arrive back from work',
        actionStep: 'I will put on my running shoes and step outside for 2 minutes.',
        completed: false
      },
      {
        id: 'h3',
        title: 'Digital Friction Inversion',
        frequency: 'daily',
        implementationTrigger: 'At 9:00 PM every evening',
        actionStep: 'I will place my phone in the hallway charger away from my bed.',
        completed: false
      }
    ]
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    author: 'Cal Newport',
    category: 'Focus & Cognitive Mastery',
    scannedAt: Date.now() - 86400000,
    summary: 'Rules for focused success in a distracted world. The ability to perform deep work is becoming increasingly rare at the exact same time it is becoming increasingly valuable.',
    coreThesis: 'Deep work produces high-value output: High-Quality Work Produced = (Time Spent) x (Intensity of Focus).',
    targetAudience: 'Knowledge workers, creators, students, and leaders overwhelmed by distraction.',
    overallMastery: 20,
    knowledgeGraph: {
      topic: 'Deep Work & Cognitive Architecture',
      bookTitle: 'Deep Work',
      author: 'Cal Newport',
      category: 'Self-Help / Peak Performance',
      coreThesis: 'Ruthless elimination of shallow distractions enables rare cognitive breakthroughs.',
      concepts: [
        {
          id: 'deep-vs-shallow',
          title: 'Deep vs. Shallow Work Spectrum',
          description: 'Understand the neurobiology of cognitive residue and why multitasking destroys creative breakthroughs.',
          difficulty: 4,
          prerequisites: [],
          mentalModel: 'Attention Residue & Cognitive Switching Penalty',
          keyTakeaway: 'When you switch from Task A to Task B, your attention does not follow immediately.',
          actionHabit: 'Schedule distinct 90-minute blocks of zero-notification deep work.'
        },
        {
          id: 'bimodal-scheduling',
          title: 'Deep Work Philosophies & Scheduling',
          description: 'Choosing your deep work scheduling mode: Monastic, Bimodal, Rhythmic, or Journalistic.',
          difficulty: 6,
          prerequisites: ['deep-vs-shallow'],
          mentalModel: 'Rhythmic Scheduling vs Monastic Retreat',
          keyTakeaway: 'The rhythmic philosophy transforms deep work into an automatic daily default.',
          actionHabit: 'Set the exact same 2-hour window every morning for deep cognitive tasks.'
        },
        {
          id: 'shutdown-ritual',
          title: 'The Structured Shutdown Ritual',
          description: 'A dedicated end-of-day sequence that closes mental loops and prevents work anxiety during rest.',
          difficulty: 5,
          prerequisites: ['deep-vs-shallow'],
          mentalModel: 'Zeigarnik Effect Neutralization',
          keyTakeaway: 'Decisive completion of a shutdown ritual allows true psychological recovery.',
          actionHabit: 'Say aloud "Shutdown Complete" after reviewing calendar and inbox at 5:30 PM.'
        }
      ],
      relationships: [
        { source: 'deep-vs-shallow', target: 'bimodal-scheduling', type: 'foundation' },
        { source: 'bimodal-scheduling', target: 'shutdown-ritual', type: 'complementary' }
      ]
    },
    habits: [
      {
        id: 'dw1',
        title: 'Morning 90-Min Focus Chamber',
        frequency: 'daily',
        implementationTrigger: 'At 8:30 AM before opening email',
        actionStep: 'Full airplane mode for 90 minutes on one difficult project.',
        completed: false
      },
      {
        id: 'dw2',
        title: 'Evening Shutdown Ritual',
        frequency: 'daily',
        implementationTrigger: 'When closing my laptop for the day',
        actionStep: 'Review task list, confirm tomorrow plan, recite "Shutdown Complete".',
        completed: false
      }
    ]
  }
];

interface LearnStore {
  profile: LearningProfile | null;
  knowledgeGraph: StructuredKnowledgeGraph | null;
  knowledgeStates: Record<string, KnowledgeState>;
  session: LearningSession | null;
  scannedBooks: ScannedBook[];
  activeBookId: string | null;
  isDemoMode: boolean;
  
  setProfile: (profile: LearningProfile) => void;
  updateProfileScores: (updates: Partial<LearningProfile>) => void;
  setKnowledgeGraph: (kg: StructuredKnowledgeGraph) => void;
  updateKnowledgeState: (conceptId: string, state: Partial<KnowledgeState>) => void;
  startSession: (topic: string, conceptId: string, bookId?: string) => void;
  endSession: () => void;
  enableDemoMode: () => void;
  addScannedBook: (book: ScannedBook) => void;
  setActiveBook: (bookId: string | null) => void;
  toggleHabitCompletion: (bookId: string, habitId: string) => void;
  reset: () => void;
}

export const useLearnStore = create<LearnStore>()(
  persist(
    (set) => ({
      profile: null,
      knowledgeGraph: null,
      knowledgeStates: {
        'identity-based-habits': {
          userId: 'demo-user',
          conceptId: 'identity-based-habits',
          mastery: 80,
          confidence: 85,
          misconceptions: [],
          evidence: ['Completed visual analysis and teach-back'],
          lastReviewed: Date.now()
        },
        'four-laws-cue': {
          userId: 'demo-user',
          conceptId: 'four-laws-cue',
          mastery: 60,
          confidence: 70,
          misconceptions: [],
          evidence: ['Practiced implementation intentions'],
          lastReviewed: Date.now()
        }
      },
      session: null,
      scannedBooks: INITIAL_BOOKS,
      activeBookId: 'atomic-habits',
      isDemoMode: false,

      setProfile: (profile) => set({ profile }),
      updateProfileScores: (updates) => 
        set((state) => ({ 
          profile: state.profile ? { ...state.profile, ...updates, updatedAt: Date.now() } : null 
        })),
      setKnowledgeGraph: (kg) => set({ knowledgeGraph: kg }),
      updateKnowledgeState: (conceptId, state) =>
        set((prev) => ({
          knowledgeStates: {
            ...prev.knowledgeStates,
            [conceptId]: {
              ...(prev.knowledgeStates[conceptId] || {
                userId: 'user-1',
                conceptId,
                mastery: 0,
                confidence: 0,
                misconceptions: [],
                evidence: [],
                lastReviewed: Date.now(),
              }),
              ...state,
              lastReviewed: Date.now(),
            },
          },
        })),
      startSession: (topic, conceptId, bookId) =>
        set({
          session: {
            id: `session-${Date.now()}`,
            userId: 'user-1',
            topic,
            startedAt: Date.now(),
            currentConcept: conceptId,
            mastery: 0,
            bookId,
          },
          activeBookId: bookId || null,
        }),
      endSession: () =>
        set((state) => ({
          session: state.session ? { ...state.session, completedAt: Date.now() } : null,
        })),
      addScannedBook: (book) =>
        set((state) => ({
          scannedBooks: [book, ...state.scannedBooks.filter((b) => b.id !== book.id)],
          activeBookId: book.id,
          knowledgeGraph: book.knowledgeGraph,
        })),
      setActiveBook: (bookId) =>
        set((state) => {
          const found = state.scannedBooks.find((b) => b.id === bookId);
          return {
            activeBookId: bookId,
            knowledgeGraph: found ? found.knowledgeGraph : state.knowledgeGraph,
          };
        }),
      toggleHabitCompletion: (bookId, habitId) =>
        set((state) => ({
          scannedBooks: state.scannedBooks.map((book) => {
            if (book.id !== bookId) return book;
            return {
              ...book,
              habits: book.habits.map((h) =>
                h.id === habitId ? { ...h, completed: !h.completed } : h
              ),
            };
          }),
        })),
      enableDemoMode: () => {
        set({
          isDemoMode: true,
          profile: {
            userId: 'demo-user',
            visualResponse: 91,
            exampleResponse: 82,
            practicalResponse: 79,
            conversationResponse: 72,
            abstractionTolerance: 51,
            preferredComplexity: 6,
            confidence: 60,
            updatedAt: Date.now(),
          },
        });
      },
      reset: () =>
        set({
          profile: null,
          knowledgeGraph: null,
          knowledgeStates: {},
          session: null,
          scannedBooks: INITIAL_BOOKS,
          activeBookId: 'atomic-habits',
          isDemoMode: false,
        }),
    }),
    {
      name: 'learnos-storage',
    }
  )
);

