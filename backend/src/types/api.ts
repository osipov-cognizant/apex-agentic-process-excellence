import { z } from 'zod';

// API Response wrapper
export const apiResponseSchema = z.object({
  success: z.boolean(),
  data: z.any().optional(),
  error: z.string().optional(),
  message: z.string().optional()
});

// Company Analysis Request
export const companyAnalysisRequestSchema = z.object({
  websiteUrl: z.string().url()
});

// Support Queues Generation Request
export const supportQueuesRequestSchema = z.object({
  companyReport: z.string().min(100)
});

// AI Interventions Request
export const aiInterventionsRequestSchema = z.object({
  companyName: z.string(),
  customerSupportQueues: z.array(z.any())
});

// Impact Rationale Request
export const impactRationaleRequestSchema = z.object({
  companyName: z.string(),
  aiInterventions: z.array(z.any()),
  customerSupportQueues: z.array(z.any())
});

// Productivity Calculation Request
export const productivityRequestSchema = z.object({
  impactAssessments: z.array(z.any()),
  categoryMappings: z.record(z.string())
});

// Prompt Management Requests
export const promptUpdateRequestSchema = z.object({
  prompts: z.record(z.string())
});

export const templateVariablesRequestSchema = z.object({
  variables: z.record(z.string())
});

// Workflow State Save Request
export const workflowStateSaveRequestSchema = z.object({
  workflowState: z.object({
    currentStep: z.enum(['scope', 'support-queues', 'impact-rationale', 'productivity']),
    stepData: z.record(z.any()),
    lastModified: z.string()
  })
});

// Export types
export type ApiResponse = z.infer<typeof apiResponseSchema>;
export type CompanyAnalysisRequest = z.infer<typeof companyAnalysisRequestSchema>;
export type SupportQueuesRequest = z.infer<typeof supportQueuesRequestSchema>;
export type AIInterventionsRequest = z.infer<typeof aiInterventionsRequestSchema>;
export type ImpactRationaleRequest = z.infer<typeof impactRationaleRequestSchema>;
export type ProductivityRequest = z.infer<typeof productivityRequestSchema>;
export type PromptUpdateRequest = z.infer<typeof promptUpdateRequestSchema>;
export type TemplateVariablesRequest = z.infer<typeof templateVariablesRequestSchema>;
export type WorkflowStateSaveRequest = z.infer<typeof workflowStateSaveRequestSchema>; 