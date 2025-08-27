const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001'

export interface ApiResponse<T = unknown> {
  success: boolean
  data?: T
  error?: string
}

export interface LLMConfig {
  provider: 'openai' | 'gemini'
  modelId: string
  apiKey: string
}

export interface CompanyAnalysis {
  companyName: string
  legalName: string
  scope: string
  website: string
  products: string[]
  services: string[]
}

// Backend response interface for discovery
export interface DiscoveryResponse {
  formalCompany: {
    name: string
    justification: string
  }
  companyReport: string
}

export interface SupportQueue {
  id: string
  name: string
  description: string
}

export interface AIInitiative {
  id: string
  name: string
  description: string
  complexity: 'Quick Win' | 'Moderate' | 'High'
  category: 'Copilot Agent' | 'Autonomous Agent' | 'Robotic Process Automation'
  productivityGain: number
}

export interface InterventionRelevance {
  initiativeId: string
  queueId: string
  isRelevant: boolean
}

export interface ImpactAssessment {
  initiativeId: string
  queueId: string
  impactPercentage: number
  rationale: string
}

export interface ProductivityData {
  productivityMatrix: Array<{
    intervention: string
    priority: number
    impact: number
    productivityGain: number
    impactOnQueues?: Array<{
      queue: string
      normalizedImpact: number
      productivityImpact: number
    }>
  }>
  totalInterventions: number
  calculatedAt: string
}

class ApiClient {
  private baseUrl: string

  constructor() {
    this.baseUrl = API_BASE_URL
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || `HTTP ${response.status}`)
      }

      const backendResponse = await response.json()
      
      // Backend returns { success: boolean, data?: T, error?: string, message?: string }
      // We want to return the same structure, not double-wrap it
      if (backendResponse.success) {
        return { success: true, data: backendResponse.data }
      } else {
        return { success: false, error: backendResponse.error }
      }
    } catch (error) {
      console.error('API Error:', error)
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      }
    }
  }

  // Configuration endpoints
  async configureLLM(config: LLMConfig): Promise<ApiResponse> {
    return this.request('/api/config/llm', {
      method: 'POST',
      body: JSON.stringify(config),
    })
  }

  async getLLMConfig(): Promise<ApiResponse<LLMConfig>> {
    return this.request('/api/config/llm')
  }

  async validateProvider(provider: string, apiKey: string): Promise<ApiResponse> {
    return this.request(`/api/validate/${provider}`, {
      method: 'POST',
      body: JSON.stringify({ apiKey }),
    })
  }

  // Analysis endpoints
  async analyzeCompany(url: string): Promise<ApiResponse<DiscoveryResponse>> {
    return this.request('/api/analyze/company', {
      method: 'POST',
      body: JSON.stringify({ websiteUrl: url }),
    })
  }

  async generateSupportQueues(companyReport?: string): Promise<ApiResponse<SupportQueue[]>> {
    const response = await this.request<{customerSupportQueues: Array<{name: string; description: string}>}>('/api/generate/support-queues', {
      method: 'POST',
      body: JSON.stringify({ 
        companyReport: companyReport || 'Company analysis data from session' 
      }),
    })

    if (response.success && response.data?.customerSupportQueues) {
      return {
        success: true,
        data: this.transformQueuesFromBackend(response.data.customerSupportQueues)
      }
    }

    return {
      success: false,
      error: response.error || 'Failed to generate support queues'
    }
  }

  async generateAIInterventions(companyName: string, customerSupportQueues: SupportQueue[]): Promise<ApiResponse<AIInitiative[]>> {
    const response = await this.request<{aiInterventions: Array<{name: string; description: string}>}>('/api/generate/ai-interventions', {
      method: 'POST',
      body: JSON.stringify({ 
        companyName,
        customerSupportQueues: customerSupportQueues.map(q => ({ name: q.name, description: q.description }))
      }),
    })

    if (response.success && response.data?.aiInterventions) {
      return {
        success: true,
        data: this.transformInterventionsFromBackend(response.data.aiInterventions)
      }
    }

    return {
      success: false,
      error: response.error || 'Failed to generate AI interventions'
    }
  }

  async calculateImpactRationale(
    companyName: string,
    aiInterventions: AIInitiative[],
    customerSupportQueues: SupportQueue[]
  ): Promise<ApiResponse<ImpactAssessment[]>> {
    const response = await this.request<{impactAssessment: Array<{intervention: string; impactOnQueues: Array<{queue: string; impactPercentage: number}>}>}>('/api/calculate/impact-rationale', {
      method: 'POST',
      body: JSON.stringify({ 
        companyName,
        aiInterventions: aiInterventions.map(i => ({ name: i.name, description: i.description })),
        customerSupportQueues: customerSupportQueues.map(q => ({ name: q.name, description: q.description }))
      }),
    })

    if (response.success && response.data?.impactAssessment) {
      return {
        success: true,
        data: this.transformImpactAssessmentsFromBackend(
          response.data.impactAssessment,
          aiInterventions,
          customerSupportQueues
        )
      }
    }

    return {
      success: false,
      error: response.error || 'Failed to calculate impact rationale'
    }
  }

  async calculateProductivity(
    impactAssessments: ImpactAssessment[],
    aiInitiatives: AIInitiative[],
    supportQueues: SupportQueue[]
  ): Promise<ApiResponse<ProductivityData>> {
    // Transform frontend impact assessments to backend format
    const backendAssessments = this.transformToBackendImpactFormat(
      impactAssessments, 
      aiInitiatives, 
      supportQueues
    )
    
    // Create category mappings from AI initiatives
    const categoryMappings: Record<string, string> = {}
    aiInitiatives.forEach(initiative => {
      categoryMappings[initiative.name] = initiative.category
    })

    return this.request('/api/calculate/productivity', {
      method: 'POST',
      body: JSON.stringify({ 
        impactAssessments: backendAssessments,
        categoryMappings
      }),
    })
  }

  // Helper method to transform frontend impact assessments to backend format
  private transformToBackendImpactFormat(
    frontendAssessments: ImpactAssessment[], 
    aiInitiatives: AIInitiative[], 
    supportQueues: SupportQueue[]
  ): Array<{intervention: string; impactOnQueues: Array<{queue: string; impactPercentage: number}>}> {
    // Group assessments by initiative
    const groupedByInitiative = frontendAssessments.reduce((acc, assessment) => {
      if (!acc[assessment.initiativeId]) {
        acc[assessment.initiativeId] = []
      }
      acc[assessment.initiativeId].push(assessment)
      return acc
    }, {} as Record<string, ImpactAssessment[]>)

    // Transform to backend format
    return Object.entries(groupedByInitiative).map(([initiativeId, assessments]) => {
      const initiative = aiInitiatives.find(i => i.id === initiativeId)
      const interventionName = initiative?.name || initiativeId
      
      return {
        intervention: interventionName,
        impactOnQueues: assessments.map(assessment => {
          const queue = supportQueues.find(q => q.id === assessment.queueId)
          const queueName = queue?.name || assessment.queueId
          
          return {
            queue: queueName,
            impactPercentage: assessment.impactPercentage
          }
        })
      }
    })
  }

  // Helper method to transform backend queues to frontend format
  private transformQueuesFromBackend(backendQueues: Array<{name: string; description: string}>): SupportQueue[] {
    return backendQueues.map((queue, index) => ({
      id: `queue_${index}_${Date.now()}`,
      name: queue.name,
      description: queue.description
    }))
  }

  // Helper method to transform backend interventions to frontend format
  private transformInterventionsFromBackend(backendInterventions: Array<{name: string; description: string}>): AIInitiative[] {
    const complexities = ['Quick Win', 'Moderate', 'High'] as const
    const categories = ['Copilot Agent', 'Autonomous Agent', 'Robotic Process Automation'] as const
    const productivityGains = { 'Copilot Agent': 10, 'Autonomous Agent': 40, 'Robotic Process Automation': 20 }
    
    return backendInterventions.map((intervention, index) => {
      const category = categories[index % categories.length]
      const complexity = complexities[index % complexities.length]
      
      return {
        id: `initiative_${index}_${Date.now()}`,
        name: intervention.name,
        description: intervention.description,
        complexity,
        category,
        productivityGain: productivityGains[category]
      }
    })
  }

  // Helper method to transform backend impact assessments to frontend format
  private transformImpactAssessmentsFromBackend(
    backendAssessments: Array<{intervention: string; impactOnQueues: Array<{queue: string; impactPercentage: number}>}>, 
    aiInitiatives: AIInitiative[], 
    supportQueues: SupportQueue[]
  ): ImpactAssessment[] {
    const frontendAssessments: ImpactAssessment[] = []
    
    backendAssessments.forEach(assessment => {
      const initiative = aiInitiatives.find(i => i.name === assessment.intervention)
      if (!initiative) return
      
      assessment.impactOnQueues.forEach((queueImpact: {queue: string; impactPercentage: number}) => {
        const queue = supportQueues.find(q => q.name === queueImpact.queue)
        if (!queue) return
        
        frontendAssessments.push({
          initiativeId: initiative.id,
          queueId: queue.id,
          impactPercentage: queueImpact.impactPercentage || 0,
          rationale: `AI-generated assessment for ${initiative.name} impact on ${queue.name}`
        })
      })
    })
    
    return frontendAssessments
  }

  // Prompt management endpoints
  async getPrompts(): Promise<ApiResponse> {
    return this.request('/api/prompts')
  }

  async savePrompts(prompts: Record<string, string>): Promise<ApiResponse> {
    return this.request('/api/prompts', {
      method: 'POST',
      body: JSON.stringify(prompts),
    })
  }

  async resetPrompts(): Promise<ApiResponse> {
    return this.request('/api/prompts', {
      method: 'DELETE',
    })
  }

  async getTemplateVariables(): Promise<ApiResponse> {
    return this.request('/api/template-variables')
  }

  async saveTemplateVariables(variables: Record<string, { value: string; description?: string }>): Promise<ApiResponse> {
    return this.request('/api/template-variables', {
      method: 'POST',
      body: JSON.stringify(variables),
    })
  }

  // Session management endpoints
  async saveState(state: unknown): Promise<ApiResponse> {
    return this.request('/api/session/save-state', {
      method: 'POST',
      body: JSON.stringify(state),
    })
  }

  async restoreState(): Promise<ApiResponse> {
    return this.request('/api/session/restore-state')
  }

  async clearSession(): Promise<ApiResponse> {
    return this.request('/api/session/clear', {
      method: 'DELETE',
    })
  }
}

export const apiClient = new ApiClient()