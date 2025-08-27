'use client'

import { useState } from 'react'
import { useAtom } from 'jotai'
import { Settings, HelpCircle, Zap, CheckCircle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { HelpModal } from '@/components/help-modal'
import { SetupModal } from '@/components/setup-modal'
import { ApexLogo } from '@/components/apex-logo'
import { validateUrl, formatUrl } from '@/lib/utils'
import { 
  showHelpModalAtom, 
  showSettingsAtom,
  showSetupModalAtom,
  currentUrlAtom,
  currentStepAtom,
  WorkflowStep,
  isLoadingAtom,
  setErrorAtom,
  isConfiguredAtom,
  companyAnalysisAtom
} from '@/stores'
import { apiClient, type DiscoveryResponse, type ApiResponse } from '@/lib/api'

export function LandingPage() {
  const [url, setUrl] = useState('')
  const [validationError, setValidationError] = useState('')
  
  const [, setShowHelpModal] = useAtom(showHelpModalAtom)
  const [, setShowSettings] = useAtom(showSettingsAtom)
  const [, setShowSetupModal] = useAtom(showSetupModalAtom)
  const [, setCurrentUrl] = useAtom(currentUrlAtom)
  const [, setCurrentStep] = useAtom(currentStepAtom)
  const [isLoading, setIsLoading] = useAtom(isLoadingAtom)
  const [, setError] = useAtom(setErrorAtom)
  const [, setCompanyAnalysis] = useAtom(companyAnalysisAtom)
  const [isConfigured] = useAtom(isConfiguredAtom)

  const handleSubmit = async () => {
    // Check LLM configuration first
    if (!isConfigured) {
      setShowSetupModal(true)
      return
    }

    // Validate URL
    if (!url.trim()) {
      setValidationError('Please enter a company website URL')
      return
    }

    const formattedUrl = formatUrl(url.trim())
    if (!validateUrl(formattedUrl)) {
      setValidationError('Please enter a valid domain URL (e.g., google.com)')
      return
    }

    setValidationError('')
    setIsLoading(true)
    setError(null)

    try {
      // Start company analysis
      const response: ApiResponse<DiscoveryResponse> = await apiClient.analyzeCompany(formattedUrl)
      
      if (response.success && response.data) {
        // Transform backend response to frontend format
        // response.data is now properly the DiscoveryResponse data from backend
        const companyAnalysis = {
          companyName: response.data.formalCompany?.name || 'Unknown Company',
          legalName: response.data.formalCompany?.name || 'Unknown Company',
          scope: response.data.companyReport || '',
          website: formattedUrl,
          products: [], // Will be populated from company report parsing if needed
          services: []  // Will be populated from company report parsing if needed
        }
        
        // IMPORTANT: Set the URL FIRST before setting company analysis
        // This ensures the normalized URL is available when the company analysis atom tries to store data
        setCurrentUrl(formattedUrl)
        
        // Now set the company analysis data in the store  
        setCompanyAnalysis(companyAnalysis)
        
        // Finally proceed to the next step
        setCurrentStep(WorkflowStep.Scope)
      } else {
        // Check if it's an LLM configuration error
        if (response.error?.includes('LLM provider not configured')) {
          setShowSetupModal(true)
        } else {
          setError(response.error || 'Failed to analyze company website')
        }
      }
    } catch {
      setError('Failed to connect to the analysis service')
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !isLoading) {
      handleSubmit()
    }
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header with Settings and Help icons */}
      <header className="w-full p-4 flex justify-between items-center relative z-10">
        {/* Configuration Status Indicator */}
        <div className="flex items-center gap-2">
          {isConfigured ? (
            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full">
              <CheckCircle className="h-4 w-4" />
              <span>AI Ready</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-sm text-amber-600 bg-amber-50 px-3 py-1 rounded-full">
              <AlertCircle className="h-4 w-4" />
              <span>LLM Settings Required</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {/* Temporary Logo Showcase Link - Remove before production */}
          <Button 
            variant={isConfigured ? "outline" : "default"}
            size="icon"
            className={`rounded-full h-10 w-10 transition-all ${
              isConfigured 
                ? "bg-white shadow-md hover:shadow-lg" 
                : "bg-amber-500 hover:bg-amber-600 shadow-lg animate-pulse"
            }`}
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setShowSettings(true)
            }}
            disabled={isLoading}
            style={{ pointerEvents: 'auto', cursor: 'pointer' }}
          >
            <Settings className={`h-5 w-5 ${isConfigured ? '' : 'text-white'}`} />
            <span className="sr-only">Settings</span>
          </Button>
          <Button 
            variant="ghost" 
            size="icon"
            className="rounded-full h-10 w-10 border border-transparent hover:border-gray-300 transition-colors"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              setShowHelpModal(true)
            }}
          >
            <HelpCircle className="h-5 w-5" />
            <span className="sr-only">Help</span>
          </Button>
        </div>
      </header>

      {/* Main content area */}
      <main className="flex-1 flex flex-col items-center justify-center px-4 -mt-16">
        {/* APEX Logo/Title */}
        <div className="mb-16 text-center">
          <ApexLogo 
            variant="landing"
            size="large"
            enableIdleReanimation={true}
            idleTimeoutMs={20000}
            className="select-none"
          />
          <p className="mt-4 text-lg text-muted-foreground/60 font-medium tracking-wide">
            Agentic Process EXcellence
          </p>
        </div>

        {/* URL Input Section */}
        <div className="w-full max-w-xl space-y-4">
          <div className="flex gap-3">
            <div className="flex-1">
              <Input
                type="text"
                placeholder="Enter company website URL (e.g., google.com)"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
                className="h-12 text-base"
              />
              {validationError && (
                <p className="text-sm text-destructive mt-2">{validationError}</p>
              )}
            </div>
            <Button 
              onClick={handleSubmit}
              loading={isLoading}
              className="h-12 px-8"
            >
              {isLoading ? 'Analyzing...' : "Let's Go"}
            </Button>
          </div>
        </div>

        {/* Helpful text */}
        <div className="mt-8 text-center max-w-md space-y-2">
          <p className="text-sm text-muted-foreground">
            Enter a company&apos;s domain to analyze opportunities to transform its processes with AI
          </p>
          {!isConfigured && (
            <div className="flex items-center justify-center gap-2 text-xs text-amber-600 bg-amber-50 px-3 py-2 rounded-lg">
              <Zap className="h-3 w-3" />
              <span>Configure your AI provider in Settings first</span>
            </div>
          )}
        </div>
      </main>

      {/* Modals */}
      <HelpModal />
      <SetupModal />
    </div>
  )
}