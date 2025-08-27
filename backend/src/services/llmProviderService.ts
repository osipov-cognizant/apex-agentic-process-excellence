import { executeWorkflow } from '../llm/workflow';
import { StageTestingFramework } from '../llm/testing/stageTestingFramework';
import { CacheService } from './cacheService';
import { LLMConfig } from '../types/session';
import { config } from '../llm/config/environment';
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";

export class LLMProviderService {
  private cacheService: CacheService;
  private stageTestingFramework?: StageTestingFramework;

  constructor() {
    this.cacheService = new CacheService();
  }

  // Initialize with session LLM config
  initializeWithConfig(llmConfig: LLMConfig, sessionId?: string) {
    this.stageTestingFramework = new StageTestingFramework({
      apiKey: llmConfig.apiKey,
      timeout: 120000,
      sessionId: sessionId,
      llmConfig: {
        provider: llmConfig.provider,
        apiKey: llmConfig.apiKey,
        modelId: llmConfig.modelId
      }
    });
  }

  // Execute full workflow with caching
  async executeWorkflow(websiteUrl: string, sessionConfig?: LLMConfig): Promise<any> {
    const cacheKey = `workflow:${websiteUrl}`;
    
    // Check cache first
    const cached = await this.cacheService.getCachedWorkflowResult(websiteUrl, 'full');
    if (cached) {
      return cached;
    }

    // Execute workflow using existing implementation
    const result = await executeWorkflow(websiteUrl);
    
    // Cache result
    await this.cacheService.cacheWorkflowResult(websiteUrl, result, 'full');
    
    return result;
  }

  // Individual stage execution
  async executeStage(stage: string, input: any, sessionConfig?: LLMConfig, sessionId?: string): Promise<any> {
    if (!this.stageTestingFramework) {
      throw new Error('LLM provider not configured. Please configure LLM settings first.');
    }

    // Check cache first for individual stages
    const cacheKey = `${stage}:${JSON.stringify(input)}`;
    const cached = await this.cacheService.getCachedResponse('stage', stage, cacheKey);
    if (cached) {
      return { success: true, data: cached };
    }

    let result;
    switch (stage) {
      case 'discovery':
        if (!input.websiteUrl) {
          throw new Error('websiteUrl is required for discovery stage');
        }
        result = await this.stageTestingFramework.testDiscovery(input.websiteUrl);
        break;
        
      case 'queue-identification':
        if (!input.companyReport) {
          throw new Error('companyReport is required for queue-identification stage');
        }
        result = await this.stageTestingFramework.testQueueIdentification(input.companyReport);
        break;
        
      case 'ai-intervention':
        if (!input.companyName || !input.customerSupportQueues) {
          throw new Error('companyName and customerSupportQueues are required for ai-intervention stage');
        }
        result = await this.stageTestingFramework.testAIIntervention(
          input.companyName, 
          input.customerSupportQueues
        );
        break;
        
      case 'impact-mapping':
        if (!input.companyName || !input.aiInterventions || !input.customerSupportQueues) {
          throw new Error('companyName, aiInterventions, and customerSupportQueues are required for impact-mapping stage');
        }
        result = await this.stageTestingFramework.testImpactMapping(
          input.companyName, 
          input.aiInterventions, 
          input.customerSupportQueues
        );
        break;
        
      default:
        throw new Error(`Unknown stage: ${stage}`);
    }

    // Cache the result
    if (result.success && result.data) {
      await this.cacheService.cacheResponse('stage', stage, cacheKey, result.data);
    }

    return result;
  }

  // Validate API key and configuration
  async validateConfiguration(provider: string, apiKey: string, modelId?: string): Promise<{ valid: boolean; message: string }> {
    try {
      let llm;
      
      // Initialize the appropriate LLM provider
      if (provider === 'gemini') {
        llm = new ChatGoogleGenerativeAI({
          model: modelId || config.GOOGLE_AI_MODEL,
          temperature: 0.1,
          apiKey: apiKey,
        });
      } else if (provider === 'openai') {
        llm = new ChatOpenAI({
          model: modelId || config.OPENAI_MODEL || 'gpt-4-turbo',
          temperature: 0.1,
          apiKey: apiKey,
        });
      } else {
        return {
          valid: false,
          message: 'Invalid provider. Must be "openai" or "gemini"'
        };
      }

      // Simple validation test with a basic math question
      const result = await llm.invoke([
        { role: 'human', content: 'What\'s 2+2? Respond with just the number.' }
      ]);
      
      // Check if we got a valid response
      if (result && result.content) {
        return { 
          valid: true, 
          message: 'API key validated successfully'
        };
      } else {
        return {
          valid: false,
          message: 'API key validation failed - no response received'
        };
      }
    } catch (error: any) {
      return { 
        valid: false, 
        message: error.message || 'API key validation failed'
      };
    }
  }

  // Get cache statistics
  async getCacheStats(): Promise<any> {
    return await this.cacheService.getCacheStats();
  }

  // Clear cache
  async clearCache(): Promise<void> {
    await this.cacheService.clearCache();
  }

  // Check if LLM provider is configured
  isConfigured(): boolean {
    return !!this.stageTestingFramework;
  }

  // Get default LLM configuration
  getDefaultConfig(): Partial<LLMConfig> {
    return {
      provider: config.DEFAULT_LLM_PROVIDER as 'openai' | 'gemini',
      modelId: config.GOOGLE_AI_MODEL
    };
  }
} 