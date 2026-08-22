import { LearningProfile, TeachingStrategy } from '@/types/learnos';
import { GemmaLocalProvider } from '../services/gemma';

export class AdaptiveEngine {
  /**
   * Determine the next teaching strategy based on the profile and current state.
   */
  static selectInitialStrategy(profile: LearningProfile): TeachingStrategy {
    // Basic heuristic based on profile
    if (profile.visualResponse > profile.exampleResponse && profile.visualResponse > profile.conversationResponse) {
      return 'VISUAL_EXPLANATION';
    } else if (profile.exampleResponse > profile.conversationResponse) {
      return 'REAL_WORLD_ANALOGY';
    } else {
      return 'SIMPLE_EXPLANATION';
    }
  }

  /**
   * Called when the user clicks "Teach Me Another Way" or expresses confusion.
   * Uses local Gemma abstraction for fast, private inference.
   */
  static async handleConfusion(
    profile: LearningProfile,
    currentStrategy: TeachingStrategy,
    userFeedback: string
  ): Promise<{ nextStrategy: TeachingStrategy, profileUpdates: Partial<LearningProfile>, debug: string }> {
    
    // Quick local check
    const isConfused = await GemmaLocalProvider.detectConfusion(userFeedback);
    
    // Evaluate via local Gemma abstraction
    const evaluation = await GemmaLocalProvider.evaluateLearnerState(
      profile, 
      currentStrategy, 
      isConfused ? 'CONFUSION' : 'PARTIAL'
    );

    return {
      nextStrategy: evaluation.recommendedNextStrategy || 'STEP_BY_STEP',
      profileUpdates: evaluation.profileUpdates,
      debug: evaluation.internalState
    };
  }
}
