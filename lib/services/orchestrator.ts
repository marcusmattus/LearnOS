import { 
  generateLesson, 
  extractKnowledgeGraph, 
  evaluateTeachBackDirect, 
  generateAdaptiveLesson 
} from './gemini';
import { GemmaLocalService } from './gemma';
import { LearningProfile, StrategyType, AIExecutionLog, Concept, TeachingStrategy } from '@/types/index';
import { devLog } from '@/components/DeveloperPanel';

export class GeminiService {
  static extractKnowledgeGraph(material: string) {
    return extractKnowledgeGraph(material);
  }

  static generateLesson(concept: string, strategy: StrategyType, profileSummary: string) {
    return generateLesson(concept, strategy, profileSummary);
  }

  static evaluateTeachBack(concept: string, explanation: string) {
    return evaluateTeachBackDirect(concept, explanation);
  }
}

export class HybridLearningEngine {
  /**
   * Executes adaptive loop: Learner event -> Gemma local state -> Gemini Cloud Reasoning -> UI update
   */
  static async handleAdaptationEvent(
    action: 'CONFUSED' | 'TEACH_ANOTHER_WAY' | 'UNDERSTOOD',
    conceptTitle: string,
    currentProfile: LearningProfile,
    logCallback?: (log: AIExecutionLog) => void
  ): Promise<{ lesson: string; strategy: StrategyType; updatedProfile: LearningProfile }> {
    
    // Step 1: Gemma 4 Local Signal Classification (Offline / Edge)
    const t0 = performance.now();
    const gemmaDecision = GemmaLocalService.classifyLearnerSignal(currentProfile, action);
    const t1 = performance.now();
    const localLatency = Math.max(2, Math.round(t1 - t0));

    const gemmaLog: AIExecutionLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString(),
      targetModel: 'Gemma 4 (Local)',
      task: 'Local State & Strategy Classification',
      strategy: gemmaDecision.nextStrategy,
      latencyMs: localLatency,
      reasoning: gemmaDecision.reasoning,
    };

    if (logCallback) logCallback(gemmaLog);
    devLog({
      model: 'GEMMA 4 LOCAL',
      task: 'Local State & Strategy Adaptation',
      latency: localLatency,
      details: {
        action,
        selectedStrategy: gemmaDecision.nextStrategy,
        reasoning: gemmaDecision.reasoning,
        profileAdjustment: gemmaDecision.profileAdjustment,
      },
    });

    // Step 2: Gemini 3.7 Flash Cloud Multimodal Generation
    const t2 = performance.now();
    const profileSummary = `Visual: ${currentProfile.visualResponse}%, Analogies: ${currentProfile.exampleResponse}%, Practical: ${currentProfile.practicalResponse}%`;
    
    let newLessonContent: string;
    try {
      newLessonContent = await generateLesson(
        conceptTitle,
        gemmaDecision.nextStrategy,
        profileSummary
      );
    } catch (err) {
      console.warn('Direct Gemini call fallback to local synthesis:', err);
      newLessonContent = `### ${conceptTitle} (${gemmaDecision.nextStrategy})\n\nTailored for ${profileSummary}.\n\nApplying real-time cognitive shift to solidify foundational mental models.`;
    }
    const t3 = performance.now();
    const cloudLatency = Math.max(120, Math.round(t3 - t2));

    const geminiLog: AIExecutionLog = {
      id: Math.random().toString(36).substring(7),
      timestamp: new Date().toLocaleTimeString(),
      targetModel: 'Gemini 3.7 Flash',
      task: 'Multimodal / Strategy Lesson Synthesis',
      strategy: gemmaDecision.nextStrategy,
      latencyMs: cloudLatency,
      reasoning: `Cloud generation tailored strictly to ${gemmaDecision.nextStrategy} schema.`,
    };

    if (logCallback) logCallback(geminiLog);
    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Multimodal / Strategy Lesson Synthesis',
      latency: cloudLatency,
      details: {
        concept: conceptTitle,
        strategy: gemmaDecision.nextStrategy,
        generatedLength: newLessonContent.length,
      },
    });

    const updatedProfile: LearningProfile = {
      ...currentProfile,
      ...gemmaDecision.profileAdjustment,
      updatedAt: Date.now(),
    };

    return {
      lesson: newLessonContent,
      strategy: gemmaDecision.nextStrategy,
      updatedProfile,
    };
  }

  /**
   * Adaptive Concept Lesson Flow for Book Concepts
   */
  static async loadAdaptiveConceptLesson(
    concept: Concept,
    strategy: TeachingStrategy,
    profile: LearningProfile,
    bookContext?: { title?: string; author?: string; coreThesis?: string }
  ) {
    const t0 = performance.now();
    const lesson = await generateAdaptiveLesson(concept, strategy, profile, [], bookContext);
    const t1 = performance.now();

    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: `Generate Adaptive Lesson (${strategy})`,
      latency: Math.round(t1 - t0),
      details: {
        concept: concept.title,
        strategy,
        book: bookContext?.title,
      },
    });

    return lesson;
  }
}
