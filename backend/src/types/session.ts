import { z } from 'zod';

// LLM Configuration Schema
export const llmConfigSchema = z.object({
  provider: z.enum(['openai', 'gemini']),
  modelId: z.string(),
  apiKey: z.string()
});

// Workflow State Schema
export const workflowStateSchema = z.object({
  currentStep: z.enum(['scope', 'support-queues', 'impact-rationale', 'productivity']),
  stepData: z.record(z.any()),
  lastModified: z.string()
});

// Session Data Schema (matches technical specification)
export const sessionDataSchema = z.object({
  llmConfig: llmConfigSchema.optional(),
  workflowState: workflowStateSchema.optional(),
  customPrompts: z.record(z.string()).optional(),
  customTemplateVariables: z.record(z.string()).optional(),
  companyAnalysis: z.any().optional(),
  supportQueues: z.array(z.any()).optional(),
  aiInitiatives: z.array(z.any()).optional(),
  relevanceMatrix: z.array(z.any()).optional(),
  impactAssessments: z.array(z.any()).optional()
});

export type LLMConfig = z.infer<typeof llmConfigSchema>;
export type WorkflowState = z.infer<typeof workflowStateSchema>;
export type SessionData = z.infer<typeof sessionDataSchema>;

// Extend express session to include our custom data
declare module 'express-session' {
  interface SessionData {
    llmConfig?: LLMConfig;
    workflowState?: WorkflowState;
    customPrompts?: Record<string, string>;
    customTemplateVariables?: Record<string, string>;
    companyAnalysis?: any;
    supportQueues?: any[];
    aiInitiatives?: any[];
    relevanceMatrix?: any[];
    impactAssessments?: any[];
  }
} 