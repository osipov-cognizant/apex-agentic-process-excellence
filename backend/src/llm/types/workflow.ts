import { z } from 'zod';
import { Annotation } from '@langchain/langgraph';

// Input types
export interface DiscoveryInput {
  websiteUrl: string;
  currentDate: string;
}

// Output types for each stage
export interface DiscoveryOutput {
  formalCompany: {
    name: string;
    justification: string;
  };
  companyReport: string;
}

export interface QueueIdentificationOutput {
  customerSupportQueues: Array<{
    name: string;
    description: string;
  }>;
}

export interface AIInterventionOutput {
  aiInterventions: Array<{
    name: string;
    description: string;
  }>;
}

export interface ImpactAssessment {
  intervention: string;
  impactOnQueues: Array<{
    queue: string;
    impactPercentage: number;
  }>;
}

export interface ImpactMappingOutput {
  impactAssessment: ImpactAssessment[];
}

// Zod Schemas for validation
export const discoveryOutputSchema = z.object({
  formalCompany: z.object({
    name: z.string(),
    justification: z.string()
  }),
  companyReport: z.string()
});

export const queueSchema = z.object({
  name: z.string(),
  description: z.string()
});

export const queueIdentificationOutputSchema = z.object({
  customerSupportQueues: z.array(queueSchema).min(7).max(10)
});

export const interventionSchema = z.object({
  name: z.string(),
  description: z.string()
});

export const aiInterventionOutputSchema = z.object({
  aiInterventions: z.array(interventionSchema).min(5).max(15)
});

export const impactAssessmentSchema = z.object({
  impactAssessment: z.array(z.object({
    intervention: z.string(),
    impactOnQueues: z.array(z.object({
      queue: z.string(),
      impactPercentage: z.number().min(0).max(100)
    }))
  }))
});

// Workflow State Schema
export interface WorkflowState {
  // Input
  websiteUrl: string;
  currentDate: string;
  
  // Stage 1 outputs
  companyName?: string;
  companyReport?: string;
  discoveryComplete?: boolean;
  
  // Stage 2 outputs
  customerSupportQueues?: Array<{
    name: string;
    description: string;
  }>;
  queueIdentificationComplete?: boolean;
  
  // Stage 3 outputs
  aiInterventions?: Array<{
    name: string;
    description: string;
  }>;
  interventionIdeationComplete?: boolean;
  
  // Stage 4 outputs
  impactAssessment?: Array<{
    intervention: string;
    impactOnQueues: Array<{
      queue: string;
      impactPercentage: number;
    }>;
  }>;
  impactMappingComplete?: boolean;
  
  // Error handling
  errors?: string[];
}

export const WorkflowStateAnnotation = Annotation.Root({
  websiteUrl: Annotation<string>,
  currentDate: Annotation<string>,
  companyName: Annotation<string>,
  companyReport: Annotation<string>,
  customerSupportQueues: Annotation<Array<{name: string; description: string}>>,
  aiInterventions: Annotation<Array<{name: string; description: string}>>,
  impactAssessment: Annotation<Array<any>>,
  discoveryComplete: Annotation<boolean>,
  queueIdentificationComplete: Annotation<boolean>,
  interventionIdeationComplete: Annotation<boolean>,
  impactMappingComplete: Annotation<boolean>,
  errors: Annotation<string[]>({
    default: () => [],
    reducer: (a, b) => a.concat(b)
  })
}); 