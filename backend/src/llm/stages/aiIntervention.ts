import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { config } from '../config/environment';
import { 
  WorkflowState, 
  AIInterventionOutput, 
  aiInterventionOutputSchema 
} from '../types/workflow';
import { loggedLLMInvoke, extractSessionId } from '../../utils/llmLoggingWrapper';

// AI Intervention Node Implementation
export const aiInterventionNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  try {
    const llm = new ChatGoogleGenerativeAI({
      model: config.GOOGLE_AI_MODEL,
      temperature: 0.9,
      apiKey: config.GOOGLE_AI_API_KEY
    });
    
    const structuredLLM = llm.withStructuredOutput(aiInterventionOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Based on the following customer support queues for {companyName}, identify potential AI interventions, i.e. artificial intelligence initiatives that could be launched at {companyName} to perform transformative optimizational changes for the customer support at {companyName}.

      Customer Support Queues:
      {customerSupportQueues}
    `);
    
    const result = await structuredLLM.invoke(
      await prompt.format({
        companyName: state.companyName,
        customerSupportQueues: JSON.stringify(state.customerSupportQueues, null, 2)
      })
    );
    
    return {
      aiInterventions: result.aiInterventions,
      interventionIdeationComplete: true
    };
  } catch (error: any) {
    console.error('AI intervention stage failed:', error);
    return {
      errors: [`AI intervention stage failed: ${error.message}`]
    };
  }
};

// Individual stage testing function with LLM configuration
export const testAIInterventionStage = async (
  companyName: string, 
  customerSupportQueues: Array<{name: string; description: string}>,
  llmConfig?: { provider: string; apiKey: string; modelId: string },
  sessionId?: string
): Promise<AIInterventionOutput> => {
  // Use session config if provided, otherwise fall back to environment
  const apiKey = llmConfig?.apiKey || config.GOOGLE_AI_API_KEY;
  const modelId = llmConfig?.modelId || config.GOOGLE_AI_MODEL;
  
  try {
    // Initialize LLM based on provider
    let llm;
    if (llmConfig?.provider === 'openai') {
      llm = new ChatOpenAI({
        model: modelId,
        temperature: 0.9,
        apiKey: apiKey,
      });
    } else {
      // Default to Gemini
      llm = new ChatGoogleGenerativeAI({
        model: modelId,
        temperature: 0.9,
        apiKey: apiKey
      });
    }
    
    const structuredLLM = llm.withStructuredOutput(aiInterventionOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Based on the following customer support queues for {companyName}, identify potential AI interventions, i.e. artificial intelligence initiatives that could be launched at {companyName} to perform transformative optimizational changes for the customer support at {companyName}.

      Customer Support Queues:
      {customerSupportQueues}
    `);
    
    const formattedPrompt = await prompt.format({
      companyName: companyName,
      customerSupportQueues: JSON.stringify(customerSupportQueues, null, 2)
    });
    
    const logSessionId = sessionId || 'test-ai-intervention';
    const provider = llmConfig?.provider || 'gemini';
    
    const result = await loggedLLMInvoke<AIInterventionOutput>(
      structuredLLM,
      formattedPrompt,
      logSessionId,
      'ai-intervention',
      provider,
      modelId
    );
    
    if (result.aiInterventions) {
      return {
        aiInterventions: result.aiInterventions
      };
    }
    
    throw new Error("AI intervention stage failed to produce required outputs");
  } catch (error: any) {
    console.error('AI intervention stage failed:', error);
    throw new Error(`AI intervention stage failed: ${error.message}`);
  }
}; 