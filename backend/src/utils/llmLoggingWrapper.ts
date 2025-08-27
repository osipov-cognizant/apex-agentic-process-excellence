import { llmLogger, LLMLogEntry } from '../services/llmLoggerService';

/**
 * Wrapper function to log LLM queries and responses
 */
export async function loggedLLMInvoke<T = any>(
  llm: any,
  prompt: string,
  sessionId: string,
  stage: string,
  provider: string,
  model: string
): Promise<T> {
  const startTime = Date.now();
  const timestamp = new Date().toISOString();
  
  try {
    console.log(`🤖 [${stage}] Starting LLM query for session ${sessionId}`);
    
    const result = await llm.invoke(prompt);
    const executionTime = Date.now() - startTime;
    
    // Extract response text - handle different response formats
    let responseText = '';
    if (typeof result === 'string') {
      responseText = result;
    } else if (result && typeof result === 'object') {
      if (result.content) {
        responseText = result.content;
      } else {
        responseText = JSON.stringify(result, null, 2);
      }
    } else {
      responseText = String(result);
    }

    const logEntry: LLMLogEntry = {
      timestamp,
      sessionId,
      stage,
      provider,
      model,
      prompt,
      response: responseText,
      executionTime,
      success: true
    };

    // Log to HTML file (async, don't block response)
    llmLogger.logLLMQuery(logEntry).catch(error => {
      console.error('Failed to log LLM query:', error);
    });

    console.log(`✅ [${stage}] LLM query completed in ${executionTime}ms for session ${sessionId}`);
    return result;
    
  } catch (error: any) {
    const executionTime = Date.now() - startTime;
    
    const logEntry: LLMLogEntry = {
      timestamp,
      sessionId,
      stage,
      provider,
      model,
      prompt,
      response: '',
      executionTime,
      success: false,
      error: error.message || 'Unknown error'
    };

    // Log error to HTML file
    llmLogger.logLLMQuery(logEntry).catch(logError => {
      console.error('Failed to log LLM error:', logError);
    });

    console.error(`❌ [${stage}] LLM query failed after ${executionTime}ms for session ${sessionId}:`, error.message);
    throw error;
  }
}

/**
 * Extract session ID from request or generate a default one
 */
export function extractSessionId(req?: any): string {
  if (req?.session?.id) {
    return req.session.id;
  }
  if (req?.sessionID) {
    return req.sessionID;
  }
  // Fallback to a timestamp-based ID if no session available
  return `no-session-${Date.now()}`;
}
