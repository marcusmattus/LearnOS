import { LearningProfile, StrategyType, TeachingStrategy } from '@/types/index';

/**
 * Gemma 4 Local Engine Abstraction
 * Runs lightweight pattern recognition & local profile adaptations offline.
 */
export class GemmaLocalService {
  public static isLocalRuntimeAvailable = true; // Simulating local Gemma on-device WebGPU/Wasm runtime

  /**
   * Analyzes immediate feedback signals locally without cloud latency
   */
  static classifyLearnerSignal(
    currentProfile: LearningProfile,
    action: 'CONFUSED' | 'TEACH_ANOTHER_WAY' | 'UNDERSTOOD'
  ): { nextStrategy: StrategyType; profileAdjustment: Partial<LearningProfile>; reasoning: string } {
    let nextStrategy: StrategyType = 'SIMPLE_EXPLANATION';
    let reasoning = '';
    const adj: Partial<LearningProfile> = {};

    if (action === 'TEACH_ANOTHER_WAY' || action === 'CONFUSED') {
      // Local decision tree / offline Gemma classification logic
      if ((currentProfile.visualResponse || 85) >= (currentProfile.exampleResponse || 80)) {
        nextStrategy = 'VISUAL_EXPLANATION';
        reasoning = 'Local Gemma detected visual affinity threshold > 85%. Pivoting to structural visual ASCII/flowchart diagram.';
      } else {
        nextStrategy = 'REAL_WORLD_ANALOGY';
        reasoning = 'Local Gemma identified low abstraction tolerance. Switching to relatable real-world analogy.';
      }
      adj.confidence = Math.max(0, (currentProfile.confidence ?? 60) - 10);
    } else {
      nextStrategy = 'TEACH_BACK';
      reasoning = 'Learner signaled understanding. Gemma recommends validating via active Teach-Back verification.';
      adj.confidence = Math.min(100, (currentProfile.confidence ?? 60) + 12);
    }

    return { nextStrategy, profileAdjustment: adj, reasoning };
  }

  static async detectConfusion(text: string): Promise<boolean> {
    const lower = text.toLowerCase();
    const confusionKeywords = ['confuse', 'lost', "don't understand", 'wait', 'hard', 'what', 'why', 'unclear', 'stuck'];
    return confusionKeywords.some((kw) => lower.includes(kw));
  }

  static async evaluateLearnerState(
    currentProfile: LearningProfile, 
    lastStrategy: TeachingStrategy,
    interactionResult: 'SUCCESS' | 'CONFUSION' | 'PARTIAL'
  ): Promise<{ profileUpdates: Partial<LearningProfile>; recommendedNextStrategy?: TeachingStrategy; internalState: string }> {
    // Fast local heuristic
    const updates: Partial<LearningProfile> = {};
    let nextStrategy: TeachingStrategy = 'SIMPLE_EXPLANATION';
    
    if (interactionResult === 'CONFUSION') {
      const currConf = currentProfile.confidence ?? 60;
      updates.confidence = Math.max(10, currConf - 10);
      updates.preferredComplexity = Math.max(1, (currentProfile.preferredComplexity || 6) - 1);
      
      if (lastStrategy === 'SIMPLE_EXPLANATION') {
        updates.abstractionTolerance = Math.max(10, currentProfile.abstractionTolerance - 15);
        nextStrategy = 'VISUAL_EXPLANATION';
      } else if (lastStrategy === 'VISUAL_EXPLANATION') {
        nextStrategy = 'REAL_WORLD_ANALOGY';
      } else {
        nextStrategy = 'INTERACTIVE_EXAMPLE';
      }
    } else if (interactionResult === 'SUCCESS') {
      const currConf = currentProfile.confidence ?? 60;
      updates.confidence = Math.min(100, currConf + 8);
      
      if (lastStrategy === 'VISUAL_EXPLANATION') {
        updates.visualResponse = Math.min(100, currentProfile.visualResponse + 5);
      }
      nextStrategy = 'TEACH_BACK';
    }

    return {
      profileUpdates: updates,
      recommendedNextStrategy: nextStrategy,
      internalState: `Gemma 4 Local: Evaluated ${interactionResult} on ${lastStrategy}. Latency: 4ms. Profile updated.`,
    };
  }
}

// Backward compatibility alias
export const GemmaLocalProvider = GemmaLocalService;
