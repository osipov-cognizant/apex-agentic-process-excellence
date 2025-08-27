import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { config } from '../config/environment';
import { 
  WorkflowState, 
  ImpactMappingOutput, 
  impactAssessmentSchema 
} from '../types/workflow';
import { loggedLLMInvoke, extractSessionId } from '../../utils/llmLoggingWrapper';

// Impact Mapping Node Implementation
export const impactMappingNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  try {
    const llm = new ChatGoogleGenerativeAI({
      model: config.GOOGLE_AI_MODEL,
      temperature: 0.01,
      apiKey: config.GOOGLE_AI_API_KEY
    });
    
    const structuredLLM = llm.withStructuredOutput(impactAssessmentSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Now please take the following AI interventions, one at a time, and for each of the following customer support queues, respond back with your assessment of impact in terms of percentage (0-100%) of impact of the AI intervention on the queue.

      AI Interventions:
      {aiInterventions}

      Customer Support Queues:
      {customerSupportQueues}

      Company: {companyName}
    `);
    
    const result = await structuredLLM.invoke(
      await prompt.format({
        companyName: state.companyName,
        aiInterventions: JSON.stringify(state.aiInterventions, null, 2),
        customerSupportQueues: JSON.stringify(state.customerSupportQueues, null, 2)
      })
    );
    
    return {
      impactAssessment: result.impactAssessment,
      impactMappingComplete: true
    };
  } catch (error: any) {
    console.error('Impact mapping stage failed:', error);
    return {
      errors: [`Impact mapping stage failed: ${error.message}`]
    };
  }
};

// Individual stage testing function with LLM configuration
export const testImpactMappingStage = async (
  companyName: string,
  aiInterventions: Array<{name: string; description: string}>,
  customerSupportQueues: Array<{name: string; description: string}>,
  llmConfig?: { provider: string; apiKey: string; modelId: string },
  sessionId?: string
): Promise<ImpactMappingOutput> => {
  // Use session config if provided, otherwise fall back to environment
  const apiKey = llmConfig?.apiKey || config.GOOGLE_AI_API_KEY;
  const modelId = llmConfig?.modelId || config.GOOGLE_AI_MODEL;
  
  try {
    // Initialize LLM based on provider
    let llm;
    if (llmConfig?.provider === 'openai') {
      llm = new ChatOpenAI({
        model: modelId,
        temperature: 0.01,
        apiKey: apiKey,
      });
    } else {
      // Default to Gemini
      llm = new ChatGoogleGenerativeAI({
        model: modelId,
        temperature: 0.01,
        apiKey: apiKey
      });
    }
    
    const structuredLLM = llm.withStructuredOutput(impactAssessmentSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Now please take the following AI interventions, one at a time, and for each of the following customer support queues, respond back with your assessment of impact in terms of percentage (0-100%) of impact of the AI intervention on the queue.

      AI Interventions:
      {aiInterventions}

      Customer Support Queues:
      {customerSupportQueues}

      Company: {companyName}
    `);
    
    const formattedPrompt = await prompt.format({
      companyName: companyName,
      aiInterventions: JSON.stringify(aiInterventions, null, 2),
      customerSupportQueues: JSON.stringify(customerSupportQueues, null, 2)
    });
    
    const logSessionId = sessionId || 'test-impact-mapping';
    const provider = llmConfig?.provider || 'gemini';
    
    const result = await loggedLLMInvoke<ImpactMappingOutput>(
      structuredLLM,
      formattedPrompt,
      logSessionId,
      'impact-mapping',
      provider,
      modelId
    );
    
    if (result.impactAssessment) {
      return {
        impactAssessment: result.impactAssessment
      };
    }
    
    throw new Error("Impact mapping stage failed to produce required outputs");
  } catch (error: any) {
    console.error('Impact mapping stage failed:', error);
    throw new Error(`Impact mapping stage failed: ${error.message}`);
  }
}; 