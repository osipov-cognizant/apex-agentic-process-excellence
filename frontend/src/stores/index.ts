import { atom } from 'jotai'
import type { 
  LLMConfig, 
  CompanyAnalysis, 
  SupportQueue, 
  AIInitiative, 
  InterventionRelevance, 
  ImpactAssessment 
} from '@/lib/api'
import { normalizeCompanyUrl } from '@/lib/utils'

// Workflow state
export enum WorkflowStep {
  Landing = 'landing',
  Scope = 'scope',
  SupportQueues = 'supportQueues',
  ImpactRationale = 'impactRationale',
  Productivity = 'productivity',
}

// LLM Configuration (stored in session storage)
export const llmConfigAtom = atom<LLMConfig | null>(null)

// Current workflow state
export const currentStepAtom = atom<WorkflowStep>(WorkflowStep.Landing)
export const currentUrlAtom = atom<string>('')

// Normalized current URL for consistent company data keying
export const normalizedCurrentUrlAtom = atom((get) => {
  const currentUrl = get(currentUrlAtom)
  return currentUrl ? normalizeCompanyUrl(currentUrl) : ''
})

// Company data storage structure
interface CompanyData {
  companyAnalysis: CompanyAnalysis | null;
  supportQueues: SupportQueue[];
  aiInitiatives: AIInitiative[];
  interventionRelevance: InterventionRelevance[];
  impactAssessments: ImpactAssessment[];
}

// Helper function to create default company data
const getDefaultCompanyData = (): CompanyData => ({
  companyAnalysis: null,
  supportQueues: [],
  aiInitiatives: [],
  interventionRelevance: [],
  impactAssessments: []
})

// Base storage for all company data (keyed by normalized URL)
const companyDataStorageAtom = atom<Record<string, CompanyData>>({})

// Company analysis data (computed atom keyed by company URL)
export const companyAnalysisAtom = atom(
  (get) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return null
    const storage = get(companyDataStorageAtom)
    return storage[normalizedUrl]?.companyAnalysis || null
  },
  (get, set, newValue: CompanyAnalysis | null) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return
    
    const storage = get(companyDataStorageAtom)
    set(companyDataStorageAtom, {
      ...storage,
      [normalizedUrl]: {
        ...getDefaultCompanyData(),
        ...storage[normalizedUrl],
        companyAnalysis: newValue
      }
    })
  }
)

// Support queues (computed atom keyed by company URL)
export const supportQueuesAtom = atom(
  (get) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return []
    const storage = get(companyDataStorageAtom)
    return storage[normalizedUrl]?.supportQueues || []
  },
  (get, set, newValue: SupportQueue[]) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return
    
    const storage = get(companyDataStorageAtom)
    set(companyDataStorageAtom, {
      ...storage,
      [normalizedUrl]: {
        ...getDefaultCompanyData(),
        ...storage[normalizedUrl],
        supportQueues: newValue
      }
    })
  }
)

// AI initiatives (computed atom keyed by company URL)
export const aiInitiativesAtom = atom(
  (get) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return []
    const storage = get(companyDataStorageAtom)
    return storage[normalizedUrl]?.aiInitiatives || []
  },
  (get, set, newValue: AIInitiative[]) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return
    
    const storage = get(companyDataStorageAtom)
    set(companyDataStorageAtom, {
      ...storage,
      [normalizedUrl]: {
        ...getDefaultCompanyData(),
        ...storage[normalizedUrl],
        aiInitiatives: newValue
      }
    })
  }
)

// Intervention relevance matrix (computed atom keyed by company URL)
export const interventionRelevanceAtom = atom(
  (get) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return []
    const storage = get(companyDataStorageAtom)
    return storage[normalizedUrl]?.interventionRelevance || []
  },
  (get, set, newValue: InterventionRelevance[]) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return
    
    const storage = get(companyDataStorageAtom)
    set(companyDataStorageAtom, {
      ...storage,
      [normalizedUrl]: {
        ...getDefaultCompanyData(),
        ...storage[normalizedUrl],
        interventionRelevance: newValue
      }
    })
  }
)

// Impact assessments (computed atom keyed by company URL)
export const impactAssessmentsAtom = atom(
  (get) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return []
    const storage = get(companyDataStorageAtom)
    return storage[normalizedUrl]?.impactAssessments || []
  },
  (get, set, newValue: ImpactAssessment[]) => {
    const normalizedUrl = get(normalizedCurrentUrlAtom)
    if (!normalizedUrl) return
    
    const storage = get(companyDataStorageAtom)
    set(companyDataStorageAtom, {
      ...storage,
      [normalizedUrl]: {
        ...getDefaultCompanyData(),
        ...storage[normalizedUrl],
        impactAssessments: newValue
      }
    })
  }
)

// UI state
export const isLoadingAtom = atom<boolean>(false)
export const errorAtom = atom<string | null>(null)

// Settings modal state
export const showSettingsAtom = atom<boolean>(false)
export const showHelpModalAtom = atom<boolean>(false)
export const showSetupModalAtom = atom<boolean>(false)

// Custom prompts and template variables (stored in session storage)
export const customPromptsAtom = atom<Record<string, string>>({})
export const customTemplateVariablesAtom = atom<Record<string, { value: string; description?: string }>>({})

// Computed atoms
export const isConfiguredAtom = atom((get) => {
  const config = get(llmConfigAtom)
  return config?.provider && config?.modelId && config?.apiKey
})

// Actions
export const resetWorkflowAtom = atom(null, (get, set) => {
  set(currentStepAtom, WorkflowStep.Landing)
  set(currentUrlAtom, '')
  // Note: Company data atoms will automatically return empty values when currentUrlAtom is empty
  // This preserves data for other companies while clearing the current workflow
  set(errorAtom, null)
})

// Action to clear data for the current company only
export const clearCurrentCompanyDataAtom = atom(null, (get, set) => {
  const normalizedUrl = get(normalizedCurrentUrlAtom)
  if (!normalizedUrl) return
  
  const storage = get(companyDataStorageAtom)
  const newStorage = { ...storage }
  delete newStorage[normalizedUrl]
  set(companyDataStorageAtom, newStorage)
})

// Action to clear all company data (for debugging or reset purposes)
export const clearAllCompanyDataAtom = atom(null, (get, set) => {
  set(companyDataStorageAtom, {})
})

export const setErrorAtom = atom(null, (get, set, error: string | null) => {
  set(errorAtom, error)
  // Only set loading to false if there's actually an error
  if (error) {
    set(isLoadingAtom, false)
  }
})