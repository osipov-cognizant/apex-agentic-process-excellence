import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { config } from '../config/environment';
import { 
  WorkflowState, 
  QueueIdentificationOutput, 
  queueIdentificationOutputSchema 
} from '../types/workflow';
import { loggedLLMInvoke, extractSessionId } from '../../utils/llmLoggingWrapper';

// Queue Identification Node Implementation
export const queueIdentificationNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  try {
    const llm = new ChatGoogleGenerativeAI({
      model: config.GOOGLE_AI_MODEL,
      temperature: 0.3,
      apiKey: config.GOOGLE_AI_API_KEY
    });
    
    const structuredLLM = llm.withStructuredOutput(queueIdentificationOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Based on the following company report, generate a list of 7-10 potential customer support queues that would be relevant for this business. For each queue, provide a 2-3 word name and a sentence long description.

      Company Description: {companyReport}

      Analysis performed on: {currentDateTime}
    `);
    
    const result = await structuredLLM.invoke(
      await prompt.format({
        companyReport: state.companyReport,
        currentDateTime: new Date().toISOString()
      })
    );
    
    return {
      customerSupportQueues: result.customerSupportQueues,
      queueIdentificationComplete: true
    };
  } catch (error: any) {
    console.error('Queue identification stage failed:', error);
    return {
      errors: [`Queue identification stage failed: ${error.message}`]
    };
  }
};

// Individual stage testing function with LLM configuration
export const testQueueIdentificationStage = async (
  companyReport: string,
  llmConfig?: { provider: string; apiKey: string; modelId: string },
  sessionId?: string
): Promise<QueueIdentificationOutput> => {
  // Use session config if provided, otherwise fall back to environment
  const apiKey = llmConfig?.apiKey || config.GOOGLE_AI_API_KEY;
  const modelId = llmConfig?.modelId || config.GOOGLE_AI_MODEL;
  
  try {
    // Initialize LLM based on provider
    let llm;
    if (llmConfig?.provider === 'openai') {
      llm = new ChatOpenAI({
        model: modelId,
        temperature: 0.3,
        apiKey: apiKey,
      });
    } else {
      // Default to Gemini
      llm = new ChatGoogleGenerativeAI({
        model: modelId,
        temperature: 0.3,
        apiKey: apiKey
      });
    }
    
    const structuredLLM = llm.withStructuredOutput(queueIdentificationOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      Based on the following company report, generate a list of 7-10 potential customer support queues that would be relevant for this business. For each queue, provide a 2-3 word name and a sentence long description.

      Company Description: {companyReport}

      Analysis performed on: {currentDateTime}
    `);
    
    const formattedPrompt = await prompt.format({
      companyReport: companyReport,
      currentDateTime: new Date().toISOString()
    });
    
    const logSessionId = sessionId || 'test-queue-identification';
    const provider = llmConfig?.provider || 'gemini';
    
    const result = await loggedLLMInvoke<QueueIdentificationOutput>(
      structuredLLM,
      formattedPrompt,
      logSessionId,
      'queue-identification',
      provider,
      modelId
    );
    
    if (result.customerSupportQueues) {
      return {
        customerSupportQueues: result.customerSupportQueues
      };
    }
    
    throw new Error("Queue identification stage failed to produce required outputs");
  } catch (error: any) {
    console.error('Queue identification stage failed:', error);
    throw new Error(`Queue identification stage failed: ${error.message}`);
  }
}; 