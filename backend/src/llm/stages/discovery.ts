import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { config } from '../config/environment';
import { 
  WorkflowState, 
  DiscoveryOutput, 
  discoveryOutputSchema 
} from '../types/workflow';
import { loggedLLMInvoke, extractSessionId } from '../../utils/llmLoggingWrapper';

// Discovery Node Implementation
export const discoveryNode = async (state: WorkflowState): Promise<Partial<WorkflowState>> => {
  try {
    // Initialize Gemini 2.5 Pro with URL context tool
    const llm = new ChatGoogleGenerativeAI({
      model: config.GOOGLE_AI_MODEL,
      temperature: 0.1,
      apiKey: config.GOOGLE_AI_API_KEY,
    });
    
    const structuredLLM = llm.withStructuredOutput(discoveryOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a helpful assistant specializing in customer support business process analysis and AI implementation strategies.

      As a business analyst conducting legitimate market research, please analyze the public information available on the following company website. Extract the legal company name and provide a 1000 words professional summary of their publicly available products and services information. This is for customer support business process improvement research purposes. 
      
      Website URL to analyze: {websiteUrl}
      Current analysis context:
      - Date: {currentDate}
      
      Please analyze the website content to provide:
      1. The formal company name with justification
      2. A comprehensive 1000-word company report covering their products, services, and business model
    `);
    
    const result = await structuredLLM.invoke(
      await prompt.format({
        websiteUrl: state.websiteUrl,
        currentDate: state.currentDate
      })
    );
    
    return {
      companyName: result.formalCompany.name,
      companyReport: result.companyReport,
      discoveryComplete: true
    };
  } catch (error: any) {
    console.error('Discovery stage failed:', error);
    return {
      errors: [`Discovery stage failed: ${error.message}`]
    };
  }
};

// Individual stage testing function with LLM configuration
export const testDiscoveryStage = async (
  websiteUrl: string, 
  llmConfig?: { provider: string; apiKey: string; modelId: string },
  sessionId?: string
): Promise<DiscoveryOutput> => {
  const testState: Partial<WorkflowState> = {
    websiteUrl,
    currentDate: new Date().toISOString()
  };
  
  // Use session config if provided, otherwise fall back to environment
  const apiKey = llmConfig?.apiKey || config.GOOGLE_AI_API_KEY;
  const modelId = llmConfig?.modelId || config.GOOGLE_AI_MODEL;
  
  try {
    // Initialize LLM based on provider
    let llm;
    if (llmConfig?.provider === 'openai') {
      llm = new ChatOpenAI({
        model: modelId,
        temperature: 0.1,
        apiKey: apiKey,
      });
    } else {
      // Default to Gemini
      llm = new ChatGoogleGenerativeAI({
        model: modelId,
        temperature: 0.1,
        apiKey: apiKey,
      });
    }
    
    const structuredLLM = llm.withStructuredOutput(discoveryOutputSchema);
    
    const prompt = ChatPromptTemplate.fromTemplate(`
      You are a helpful assistant specializing in customer support business process analysis and AI implementation strategies.

      As a business analyst conducting legitimate market research, please analyze the public information available on the following company website. Extract the legal company name and provide a 1000 words professional summary of their publicly available products and services information. This is for customer support business process improvement research purposes. 
      
      Website URL to analyze: {websiteUrl}
      Current analysis context:
      - Date: {currentDate}
      
      Please analyze the website content to provide:
      1. The formal company name with justification
      2. A comprehensive 1000-word company report covering their products, services, and business model
    `);
    
    const formattedPrompt = await prompt.format({
      websiteUrl: testState.websiteUrl,
      currentDate: testState.currentDate
    });
    
    const logSessionId = sessionId || 'test-discovery';
    const provider = llmConfig?.provider || 'gemini';
    
    const result = await loggedLLMInvoke<DiscoveryOutput>(
      structuredLLM,
      formattedPrompt,
      logSessionId,
      'discovery',
      provider,
      modelId
    );
    
    if (result.formalCompany && result.companyReport) {
      return {
        formalCompany: {
          name: result.formalCompany.name,
          justification: result.formalCompany.justification
        },
        companyReport: result.companyReport
      };
    }
    
    throw new Error("Discovery stage failed to produce required outputs");
  } catch (error: any) {
    console.error('Discovery stage failed:', error);
    throw new Error(`Discovery stage failed: ${error.message}`);
  }
}; 