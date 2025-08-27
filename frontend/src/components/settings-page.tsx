'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { ArrowLeft, Check, X, Eye, EyeOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select'
import { 
  llmConfigAtom, 
  showSettingsAtom,
  customPromptsAtom,
  customTemplateVariablesAtom
} from '@/stores'
import { apiClient, type LLMConfig } from '@/lib/api'
import { PromptManagement } from '@/components/prompt-management'
import { 
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from '@/components/ui/tabs'

const LLM_PROVIDERS = {
  openai: {
    name: 'OpenAI',
    models: [
      'gpt-4o',
      'gpt-4o-mini', 
      'gpt-4-turbo',
      'gpt-3.5-turbo',
      'o1-preview',
      'o1-mini',
      'o3-mini'
    ]
  },
  gemini: {
    name: 'Google Gemini',
    models: [
      'gemini-2.5-pro',
      'gemini-2.5-flash',
      'gemini-1.5-pro',
      'gemini-1.5-flash',
      'gemini-1.5-flash-8b'
    ]
  }
} as const

export function SettingsPage() {
  const [llmConfig, setLlmConfig] = useAtom(llmConfigAtom)
  const [, setShowSettings] = useAtom(showSettingsAtom)
  const [customPrompts] = useAtom(customPromptsAtom)
  const [customTemplateVariables] = useAtom(customTemplateVariablesAtom)

  const [formData, setFormData] = useState<LLMConfig>({
    provider: 'gemini',
    modelId: 'gemini-2.5-pro',
    apiKey: ''
  })
  
  const [showApiKey, setShowApiKey] = useState(false)
  const [isValidating, setIsValidating] = useState(false)
  const [validationStatus, setValidationStatus] = useState<'idle' | 'success' | 'error'>('idle')
  const [validationError, setValidationError] = useState('')

  useEffect(() => {
    if (llmConfig) {
      setFormData(llmConfig)
    }
  }, [llmConfig])

  const handleProviderChange = (provider: 'openai' | 'gemini') => {
    const defaultModel = LLM_PROVIDERS[provider].models[0]
    setFormData({
      ...formData,
      provider,
      modelId: defaultModel
    })
    setValidationStatus('idle')
  }

  const handleModelChange = (modelId: string) => {
    setFormData({
      ...formData,
      modelId
    })
    setValidationStatus('idle')
  }

  const handleApiKeyChange = (apiKey: string) => {
    setFormData({
      ...formData,
      apiKey
    })
    setValidationStatus('idle')
  }

  const validateApiKey = async () => {
    if (!formData.apiKey.trim()) {
      setValidationError('Please enter an API key')
      return
    }

    setIsValidating(true)
    setValidationError('')
    
    try {
      const response = await apiClient.validateProvider(formData.provider, formData.apiKey)
      
      if (response.success) {
        setValidationStatus('success')
        // Save the configuration
        setLlmConfig(formData)
        await apiClient.configureLLM(formData)
      } else {
        setValidationStatus('error')
        setValidationError(response.error || 'API key validation failed')
      }
    } catch {
      setValidationStatus('error')
      setValidationError('Failed to validate API key')
    } finally {
      setIsValidating(false)
    }
  }

  const getValidationIcon = () => {
    switch (validationStatus) {
      case 'success':
        return <Check className="h-4 w-4 text-green-600" />
      case 'error':
        return <X className="h-4 w-4 text-red-600" />
      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b px-6 py-4">
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setShowSettings(false)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <h1 className="text-2xl font-semibold">Settings</h1>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-6">
        <Tabs defaultValue="llm" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="llm">LLM Configuration</TabsTrigger>
            <TabsTrigger value="prompts">Prompt Management</TabsTrigger>
            <TabsTrigger value="summary">Configuration Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="llm" className="space-y-6 mt-6">
            {/* LLM Configuration Section */}
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">LLM Provider Configuration</h2>
                <p className="text-sm text-muted-foreground">
                  Configure your AI provider settings. API keys are stored securely in your browser session.
                </p>
              </div>

              {/* Provider Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Provider</label>
                <Select value={formData.provider} onValueChange={handleProviderChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="gemini">Google Gemini</SelectItem>
                    <SelectItem value="openai">OpenAI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Model Selection */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Model</label>
                <Select value={formData.modelId} onValueChange={handleModelChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LLM_PROVIDERS[formData.provider].models.map((model) => (
                      <SelectItem key={model} value={model}>
                        {model}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* API Key */}
              <div className="space-y-2">
                <label className="text-sm font-medium">API Key</label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      type={showApiKey ? 'text' : 'password'}
                      placeholder={`Enter your ${LLM_PROVIDERS[formData.provider].name} API key`}
                      value={formData.apiKey}
                      onChange={(e) => handleApiKeyChange(e.target.value)}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7"
                      onClick={() => setShowApiKey(!showApiKey)}
                    >
                      {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                  <Button 
                    onClick={validateApiKey}
                    disabled={isValidating || !formData.apiKey.trim()}
                    className="min-w-[100px]"
                  >
                    {isValidating ? 'Validating...' : 'Validate'}
                    {getValidationIcon()}
                  </Button>
                </div>
                {validationError && (
                  <p className="text-sm text-destructive">{validationError}</p>
                )}
                {validationStatus === 'success' && (
                  <p className="text-sm text-green-600">API key validated successfully</p>
                )}
              </div>
            </section>
          </TabsContent>

          <TabsContent value="prompts" className="mt-6">
            <div>
              <h2 className="text-xl font-semibold mb-2">Prompt Management</h2>
              <p className="text-sm text-muted-foreground mb-6">
                Customize the AI prompts used throughout the analysis workflow and manage template variables.
              </p>
              <PromptManagement />
            </div>
          </TabsContent>

          <TabsContent value="summary" className="mt-6">
            {/* Current Configuration Summary */}
            <section className="space-y-6">
              <div>
                <h2 className="text-xl font-semibold mb-2">Configuration Summary</h2>
                <p className="text-sm text-muted-foreground">
                  Overview of your current APEX configuration and settings.
                </p>
              </div>

              {/* LLM Configuration Status */}
              <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold">LLM Provider</h3>
                {llmConfig ? (
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Provider:</span>
                      <span className="text-sm">{LLM_PROVIDERS[llmConfig.provider as keyof typeof LLM_PROVIDERS].name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Model:</span>
                      <span className="text-sm">{llmConfig.modelId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm font-medium">Status:</span>
                      <span className="text-sm text-green-600">✓ Configured</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">No LLM provider configured</p>
                )}
              </div>

              {/* Prompt Configuration Status */}
              <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold">Prompt Configuration</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Custom prompts:</span>
                    <span className="text-sm">{Object.keys(customPrompts).length} configured</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Template variables:</span>
                    <span className="text-sm">{Object.keys(customTemplateVariables).length} configured</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Status:</span>
                    <span className="text-sm text-green-600">✓ Ready</span>
                  </div>
                </div>
              </div>

              {/* System Information */}
              <div className="p-4 border rounded-lg space-y-4">
                <h3 className="font-semibold">System Information</h3>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Frontend version:</span>
                    <span className="text-sm">Next.js 15.3.3</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Session storage:</span>
                    <span className="text-sm text-green-600">✓ Available</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium">Backend connection:</span>
                    <span className="text-sm">http://localhost:3001</span>
                  </div>
                </div>
              </div>
            </section>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}