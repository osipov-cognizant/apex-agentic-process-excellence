'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from '@/components/ui/tabs'
import { 
  customPromptsAtom,
  customTemplateVariablesAtom
} from '@/stores'
import { apiClient } from '@/lib/api'

const DEFAULT_PROMPTS = {
  companyAnalysis: `Analyze the provided company website and extract the following information:
1. Legal company name (from Terms & Conditions, Privacy Policy, About page)
2. Company scope and business description
3. Primary products and services offered
4. Target market and customer base

Website URL: {{company_url}}
Current Date: {{current_date}}

Please provide a structured response with clear sections for each piece of information.`,

  supportQueues: `Based on the company analysis provided, generate 3-5 potential customer support queues that would benefit from AI automation.

Company: {{company_name}}
Scope: {{company_scope}}

For each support queue, provide:
1. Queue name
2. Description of typical customer inquiries
3. Complexity level (Low/Medium/High)
4. Current volume estimate

Focus on queues that handle repetitive, rule-based inquiries that could be automated.`,

  aiInterventions: `Generate 4-6 AI intervention suggestions for the identified support queues.

Company: {{company_name}}
Support Queues: {{support_queues}}

For each intervention, specify:
1. Intervention name
2. Detailed description
3. Implementation complexity (Quick Win/Moderate/High)
4. AI category (Copilot Agent/Autonomous Agent/Robotic Process Automation)
5. Expected impact areas

Consider both technical feasibility and business value.`,

  impactAssessment: `Calculate impact percentages and provide rationales for each AI intervention on each support queue.

Company: {{company_name}}
AI Interventions: {{ai_interventions}}
Support Queues: {{support_queues}}

For each intervention-queue combination:
1. Impact percentage (0-100%)
2. Detailed rationale explaining the impact
3. Key assumptions
4. Risk factors

Base calculations on industry benchmarks and implementation complexity.`
}

// Generate stable values that don't change on every render
const getDefaultVariables = () => ({
  current_datetime: new Date().toISOString(),
  current_date: new Date().toLocaleDateString(),
  current_time: new Date().toLocaleTimeString(),
  session_id: 'demo_session',
  user_agent: typeof navigator !== 'undefined' ? navigator.userAgent : 'Unknown'
})

export function PromptManagement() {
  const [customPrompts, setCustomPromptsAtom] = useAtom(customPromptsAtom)
  const [customVariables, setCustomVariablesAtom] = useAtom(customTemplateVariablesAtom)

  const [selectedPrompt, setSelectedPrompt] = useState('companyAnalysis')
  const [promptText, setPromptText] = useState('')
  const [newVariableName, setNewVariableName] = useState('')
  const [newVariableValue, setNewVariableValue] = useState('')
  const [newVariableDescription, setNewVariableDescription] = useState('')

  // Load prompt text when selection changes
  useEffect(() => {
    const currentPrompt = customPrompts[selectedPrompt] || DEFAULT_PROMPTS[selectedPrompt as keyof typeof DEFAULT_PROMPTS] || ''
    setPromptText(currentPrompt)
  }, [selectedPrompt, customPrompts])

  const savePrompt = () => {
    const newPrompts = { ...customPrompts, [selectedPrompt]: promptText }
    setCustomPromptsAtom(newPrompts)
    
    // Also save to backend
    apiClient.savePrompts(newPrompts)
  }

  const resetPrompt = () => {
    const defaultPrompt = DEFAULT_PROMPTS[selectedPrompt as keyof typeof DEFAULT_PROMPTS] || ''
    setPromptText(defaultPrompt)
    
    // Remove from custom prompts
    const newPrompts = { ...customPrompts }
    delete newPrompts[selectedPrompt]
    setCustomPromptsAtom(newPrompts)
  }

  const resetAllPrompts = () => {
    setCustomPromptsAtom({})
    setPromptText(DEFAULT_PROMPTS[selectedPrompt as keyof typeof DEFAULT_PROMPTS] || '')
    apiClient.resetPrompts()
  }

  const addVariable = () => {
    if (!newVariableName.trim()) return
    
    const variableName = newVariableName.startsWith('{{') ? 
      newVariableName : `{{${newVariableName}}}`
    
    const newVariables = {
      ...customVariables,
      [variableName]: {
        value: newVariableValue,
        description: newVariableDescription
      }
    }
    
    setCustomVariablesAtom(newVariables)
    apiClient.saveTemplateVariables(newVariables)
    
    // Clear form
    setNewVariableName('')
    setNewVariableValue('')
    setNewVariableDescription('')
  }

  const deleteVariable = (variableName: string) => {
    const newVariables = { ...customVariables }
    delete newVariables[variableName]
    setCustomVariablesAtom(newVariables)
    apiClient.saveTemplateVariables(newVariables)
  }

  const processPromptPreview = (text: string) => {
    let processed = text
    
    // Replace default variables
    const defaultVars = getDefaultVariables()
    Object.entries(defaultVars).forEach(([key, value]) => {
      const pattern = new RegExp(`{{${key}}}`, 'g')
      processed = processed.replace(pattern, value.toString())
    })
    
    // Replace custom variables
    Object.entries(customVariables).forEach(([key, varData]) => {
      const pattern = new RegExp(key.replace(/[{}]/g, '\\$&'), 'g')
      processed = processed.replace(pattern, varData.value || key)
    })
    
    return processed
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="prompts" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="prompts">Prompt Templates</TabsTrigger>
          <TabsTrigger value="variables">Template Variables</TabsTrigger>
        </TabsList>

        <TabsContent value="prompts" className="space-y-6">
          {/* Prompt Category Selection */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Prompt Category</label>
            <select 
              value={selectedPrompt}
              onChange={(e) => setSelectedPrompt(e.target.value)}
              className="w-full p-2 border rounded-md"
            >
              <option value="companyAnalysis">Company Analysis</option>
              <option value="supportQueues">Support Queue Generation</option>
              <option value="aiInterventions">AI Interventions</option>
              <option value="impactAssessment">Impact Assessment</option>
            </select>
          </div>

          {/* Prompt Editor */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="text-sm font-medium">Prompt Template</label>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={resetPrompt}>
                  Reset to Default
                </Button>
                <Button size="sm" onClick={savePrompt}>
                  Save Prompt
                </Button>
              </div>
            </div>
            <textarea
              value={promptText}
              onChange={(e) => setPromptText(e.target.value)}
              className="w-full h-64 p-3 border rounded-md font-mono text-sm resize-none"
              placeholder="Enter your custom prompt template..."
            />
            <div className="text-xs text-muted-foreground">
              {promptText.length} characters • Use {`{{variable_name}}`} for dynamic content
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <label className="text-sm font-medium">Preview (with current variables)</label>
            <div className="p-3 border rounded-md bg-muted/50 text-sm max-h-32 overflow-y-auto">
              <pre className="whitespace-pre-wrap font-mono">
                {processPromptPreview(promptText)}
              </pre>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-between">
            <Button variant="destructive" onClick={resetAllPrompts}>
              Reset All Prompts
            </Button>
            <div className="text-sm text-muted-foreground">
              {Object.keys(customPrompts).length} custom prompts configured
            </div>
          </div>
        </TabsContent>

        <TabsContent value="variables" className="space-y-6">
          {/* Default Variables */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Default Variables (Read-only)</h3>
            <div className="grid gap-3">
              {Object.entries(getDefaultVariables()).map(([key, value]) => (
                <div key={key} className="flex items-center justify-between p-3 border rounded-lg bg-muted/30">
                  <div>
                    <code className="text-sm font-mono">{`{{${key}}}`}</code>
                    <p className="text-xs text-muted-foreground mt-1">
                      System-generated variable
                    </p>
                  </div>
                  <div className="text-sm font-mono text-muted-foreground">
                    {value.toString()}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Custom Variables */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Custom Variables</h3>
            
            {/* Add Variable Form */}
            <div className="p-4 border rounded-lg space-y-3">
              <h4 className="font-medium">Add New Variable</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Input
                  placeholder="Variable name (without {{}})"
                  value={newVariableName}
                  onChange={(e) => setNewVariableName(e.target.value)}
                />
                <Input
                  placeholder="Variable value"
                  value={newVariableValue}
                  onChange={(e) => setNewVariableValue(e.target.value)}
                />
                <Input
                  placeholder="Description (optional)"
                  value={newVariableDescription}
                  onChange={(e) => setNewVariableDescription(e.target.value)}
                />
              </div>
              <Button onClick={addVariable} disabled={!newVariableName.trim()}>
                Add Variable
              </Button>
            </div>

            {/* Custom Variables List */}
            <div className="space-y-3">
              {Object.entries(customVariables).length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">
                  No custom variables configured
                </p>
              ) : (
                Object.entries(customVariables).map(([key, varData]) => (
                  <div key={key} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex-1">
                      <code className="text-sm font-mono">{key}</code>
                      <p className="text-xs text-muted-foreground mt-1">
                        {varData.description || 'Custom variable'}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-sm font-mono text-muted-foreground">
                        {varData.value}
                      </div>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteVariable(key)}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}