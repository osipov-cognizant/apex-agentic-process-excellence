'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { Settings2, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MarkdownPreview } from '@/components/ui/markdown-preview'
import {
  companyAnalysisAtom,
  currentStepAtom,
  currentUrlAtom,
  WorkflowStep,
  isLoadingAtom,
  setErrorAtom
} from '@/stores'
// import type { CompanyAnalysis } from '@/lib/api' // Removed - not used directly in this component


export function ScopePage() {
  const [companyAnalysis, setCompanyAnalysis] = useAtom(companyAnalysisAtom)
  const [currentUrl] = useAtom(currentUrlAtom)
  const [, setCurrentStep] = useAtom(currentStepAtom)
  const [isLoading, setIsLoading] = useAtom(isLoadingAtom)
  const [, setError] = useAtom(setErrorAtom)
  
  const [scopeDescription, setScopeDescription] = useState('')
  const [showTileConfig, setShowTileConfig] = useState(false)
  const [isScopeLoading, setIsScopeLoading] = useState(true)

  useEffect(() => {
    if (companyAnalysis?.scope) {
      setScopeDescription(companyAnalysis.scope)
      setIsScopeLoading(false)
    } else if (companyAnalysis) {
      // Company analysis loaded but no scope yet
      setIsScopeLoading(false)
    }
  }, [companyAnalysis])

  const handleNextStep = async () => {
    if (!scopeDescription.trim()) {
      setError('Please provide a scope description')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Save the updated scope description if changed
      if (scopeDescription !== companyAnalysis?.scope && companyAnalysis) {
        // Update company analysis with new scope
        setCompanyAnalysis({ ...companyAnalysis, scope: scopeDescription })
      }

      // Proceed to support queues page (data will be loaded there)
      setCurrentStep(WorkflowStep.SupportQueues)
    } catch {
      setError('Failed to proceed to next step')
    } finally {
      setIsLoading(false)
    }
  }

  const breadcrumbs = [
    { label: `Start (${currentUrl})`, onClick: () => setCurrentStep(WorkflowStep.Landing) },
    { label: 'Scope', active: true }
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb Navigation */}
      <nav className="border-b px-6 py-4">
        <div className="flex items-center text-sm text-muted-foreground">
          {breadcrumbs.map((crumb, index) => (
            <div key={index} className="flex items-center">
              {index > 0 && <ChevronRight className="h-4 w-4 mx-2" />}
              {crumb.active ? (
                <span className="text-foreground font-medium">
                  {crumb.label}
                </span>
              ) : (
                <button
                  onClick={crumb.onClick}
                  className="hover:text-foreground transition-colors cursor-pointer"
                >
                  {crumb.label}
                </button>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-4xl mx-auto p-6 space-y-8">

        {/* Activity Tiles */}
        <section className="space-y-4">
          <h1 className="text-3xl font-bold">
            {companyAnalysis?.companyName || 'Loading...'}
          </h1>

          <h2 className="text-xl font-semibold">Process Excellence Opportunities</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Agentify Customer Support - Active */}
            <div className="relative group">
              <div className="p-6 border rounded-lg bg-card hover:shadow-md transition-shadow cursor-pointer">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Agentify Customer Support</h3>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => setShowTileConfig(true)}
                  >
                    <Settings2 className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-sm text-muted-foreground mb-4">
                  Optimize customer support processes with AI-powered automation
                </p>
                <Button 
                  onClick={handleNextStep}
                  loading={isLoading}
                  className="w-full"
                >
                  {isLoading ? 'Processing...' : 'Configure'}
                </Button>
              </div>
            </div>

            {/* Transform Go To Market - Inactive */}
            <div className="p-6 border rounded-lg bg-muted/50 opacity-60">
              <h3 className="font-semibold mb-3">Transform Go To Market</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Enhance sales and marketing processes with AI insights
              </p>
              <Button variant="outline" disabled className="w-full">
                Coming Soon
              </Button>
            </div>

            {/* Add New Activity - Inactive */}
            <div className="p-6 border-2 border-dashed border-muted-foreground/25 rounded-lg bg-muted/30 opacity-60">
              <div className="text-center">
                <div className="text-2xl mb-3">+</div>
                <h3 className="font-semibold mb-3">Add Activity</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create custom process excellence activities
                </p>
                <Button variant="outline" disabled className="w-full">
                  Coming Soon
                </Button>
              </div>
            </div>
          </div>          
        </section>

        {/* Company Information */}
        <section className="space-y-4">
          
          {/* Scope Description */}
          <MarkdownPreview
            value={scopeDescription}
            onChange={setScopeDescription}
            placeholder="Describe your company's products and offerings...

You can use **markdown** formatting:
- **Bold text**
- *Italic text*
- # Headings
- Lists and more"
            disabled={isLoading}
            isLoading={isScopeLoading}
            label="Scope Description"
            minHeight="400px"
          />
        </section>


        {/* Tile Configuration Modal */}
        {showTileConfig && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-background p-6 rounded-lg max-w-md w-full mx-4">
              <h3 className="text-lg font-semibold mb-4">Configure AI Interventions</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Implementation Complexity</label>
                  <select className="w-full p-2 border rounded">
                    <option value="Quick Win">Quick Win (2-4 months)</option>
                    <option value="Moderate">Moderate (4-6 months)</option>
                    <option value="High">High (6-9+ months)</option>
                  </select>
                </div>
                
                <div>
                  <label className="text-sm font-medium mb-2 block">AI Initiative Category</label>
                  <select className="w-full p-2 border rounded">
                    <option value="Copilot Agent">Copilot Agent (10% Productivity)</option>
                    <option value="Autonomous Agent">Autonomous Agent (40% Productivity)</option>
                    <option value="Robotic Process Automation">RPA (20% Productivity)</option>
                  </select>
                </div>
              </div>
              
              <div className="flex gap-2 mt-6">
                <Button onClick={() => setShowTileConfig(false)} variant="outline" className="flex-1">
                  Cancel
                </Button>
                <Button onClick={() => setShowTileConfig(false)} className="flex-1">
                  Save
                </Button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  )
}