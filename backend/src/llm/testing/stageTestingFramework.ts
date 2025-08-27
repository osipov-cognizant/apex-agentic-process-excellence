import { z } from "zod";
import { 
  DiscoveryOutput, 
  QueueIdentificationOutput, 
  AIInterventionOutput, 
  ImpactMappingOutput 
} from '../types/workflow';
import { testDiscoveryStage } from '../stages/discovery';
import { testQueueIdentificationStage } from '../stages/queueIdentification';
import { testAIInterventionStage } from '../stages/aiIntervention';
import { testImpactMappingStage } from '../stages/impactMapping';

// Test configuration interface
export interface StageTestConfig {
  apiKey?: string;
  timeout?: number;
  retries?: number;
  sessionId?: string;
  llmConfig?: {
    provider: string;
    apiKey: string;
    modelId: string;
  };
}

// Test result interface
export interface StageTestResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  executionTime: number;
  metadata?: any;
}

export class StageTestingFramework {
  private config: StageTestConfig;

  constructor(config: StageTestConfig = {}) {
    this.config = {
      timeout: 60000, // 60 seconds default
      retries: 2,
      ...config
    };
  }

  /**
   * Test the Discovery stage with a given website URL
   */
  async testDiscovery(websiteUrl: string): Promise<StageTestResult<DiscoveryOutput>> {
    const startTime = Date.now();
    
    try {
      const result = await this.withTimeout(
        testDiscoveryStage(websiteUrl, this.config.llmConfig, this.config.sessionId),
        this.config.timeout!
      );
      
      return {
        success: true,
        data: result,
        executionTime: Date.now() - startTime
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
  }

  /**
   * Test the Queue Identification stage with company report
   */
  async testQueueIdentification(companyReport: string): Promise<StageTestResult<QueueIdentificationOutput>> {
    const startTime = Date.now();
    
    try {
      const result = await this.withTimeout(
        testQueueIdentificationStage(companyReport, this.config.llmConfig, this.config.sessionId),
        this.config.timeout!
      );
      
      return {
        success: true,
        data: result,
        executionTime: Date.now() - startTime
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
  }

  /**
   * Test the AI Intervention stage
   */
  async testAIIntervention(
    companyName: string, 
    customerSupportQueues: Array<{name: string; description: string}>
  ): Promise<StageTestResult<AIInterventionOutput>> {
    const startTime = Date.now();
    
    try {
      const result = await this.withTimeout(
        testAIInterventionStage(companyName, customerSupportQueues, this.config.llmConfig, this.config.sessionId),
        this.config.timeout!
      );
      
      return {
        success: true,
        data: result,
        executionTime: Date.now() - startTime
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
  }

  /**
   * Test the Impact Mapping stage
   */
  async testImpactMapping(
    companyName: string,
    aiInterventions: Array<{name: string; description: string}>,
    customerSupportQueues: Array<{name: string; description: string}>
  ): Promise<StageTestResult<ImpactMappingOutput>> {
    const startTime = Date.now();
    
    try {
      const result = await this.withTimeout(
        testImpactMappingStage(companyName, aiInterventions, customerSupportQueues, this.config.llmConfig, this.config.sessionId),
        this.config.timeout!
      );
      
      return {
        success: true,
        data: result,
        executionTime: Date.now() - startTime
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        executionTime: Date.now() - startTime
      };
    }
  }

  /**
   * Run a comprehensive test pipeline using real data from each stage
   */
  async testFullPipeline(websiteUrl: string): Promise<{
    stages: {
      discovery: StageTestResult<DiscoveryOutput>;
      queueIdentification?: StageTestResult<QueueIdentificationOutput>;
      aiIntervention?: StageTestResult<AIInterventionOutput>;
      impactMapping?: StageTestResult<ImpactMappingOutput>;
    };
    totalExecutionTime: number;
    overallSuccess: boolean;
  }> {
    const startTime = Date.now();
    const stages: any = {};
    
    // Stage 1: Discovery
    stages.discovery = await this.testDiscovery(websiteUrl);
    
    if (stages.discovery.success && stages.discovery.data) {
      // Stage 2: Queue Identification
      stages.queueIdentification = await this.testQueueIdentification(
        stages.discovery.data.companyReport
      );
      
      if (stages.queueIdentification.success && stages.queueIdentification.data) {
        // Stage 3: AI Intervention
        stages.aiIntervention = await this.testAIIntervention(
          stages.discovery.data.formalCompany.name,
          stages.queueIdentification.data.customerSupportQueues
        );
        
        if (stages.aiIntervention.success && stages.aiIntervention.data) {
          // Stage 4: Impact Mapping
          stages.impactMapping = await this.testImpactMapping(
            stages.discovery.data.formalCompany.name,
            stages.aiIntervention.data.aiInterventions,
            stages.queueIdentification.data.customerSupportQueues
          );
        }
      }
    }
    
    const overallSuccess = stages.discovery.success && 
                          stages.queueIdentification?.success && 
                          stages.aiIntervention?.success && 
                          stages.impactMapping?.success;
    
    return {
      stages,
      totalExecutionTime: Date.now() - startTime,
      overallSuccess
    };
  }

  /**
   * Validate output schemas for each stage
   */
  validateStageOutput<T>(output: T, schema: z.ZodSchema<T>): { valid: boolean; errors?: string[] } {
    try {
      schema.parse(output);
      return { valid: true };
    } catch (error) {
      if (error instanceof z.ZodError) {
        return {
          valid: false,
          errors: error.issues.map(issue => `${issue.path.join('.')}: ${issue.message}`)
        };
      }
      return {
        valid: false,
        errors: [(error as any).message]
      };
    }
  }

  private async withTimeout<T>(promise: Promise<T>, timeoutMs: number): Promise<T> {
    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs);
    });
    
    return Promise.race([promise, timeoutPromise]);
  }
}

// Export factory function
export const createStageTestingFramework = (config?: StageTestConfig): StageTestingFramework => {
  return new StageTestingFramework(config);
}; 