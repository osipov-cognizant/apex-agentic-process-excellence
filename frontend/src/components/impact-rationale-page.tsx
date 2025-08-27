'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { 
  supportQueuesAtom,
  aiInitiativesAtom,
  interventionRelevanceAtom,
  impactAssessmentsAtom,
  currentStepAtom,
  currentUrlAtom,
  WorkflowStep,
  isLoadingAtom,
  setErrorAtom
} from '@/stores'
import { apiClient, type ImpactAssessment } from '@/lib/api'

export function ImpactRationalePage() {
  const [supportQueues] = useAtom(supportQueuesAtom)
  const [aiInitiatives] = useAtom(aiInitiativesAtom)
  const [relevanceMatrix] = useAtom(interventionRelevanceAtom)
  const [impactAssessments, setImpactAssessments] = useAtom(impactAssessmentsAtom)
  const [currentUrl] = useAtom(currentUrlAtom)

  const [, setCurrentStep] = useAtom(currentStepAtom)
  const [isLoading, setIsLoading] = useAtom(isLoadingAtom)
  const [, setError] = useAtom(setErrorAtom)

  const [localAssessments, setLocalAssessments] = useState<ImpactAssessment[]>([])

  // Initialize assessments when component mounts
  useEffect(() => {
    if (impactAssessments.length > 0) {
      setLocalAssessments(impactAssessments)
    } else {
      // Create initial assessments for all relevant combinations
      const relevantCombinations = relevanceMatrix.filter(r => r.isRelevant)
      const initialAssessments: ImpactAssessment[] = relevantCombinations.map(combination => ({
        initiativeId: combination.initiativeId,
        queueId: combination.queueId,
        impactPercentage: 0,
        rationale: ''
      }))
      
      setLocalAssessments(initialAssessments)
      setImpactAssessments(initialAssessments)
    }
  }, [impactAssessments, relevanceMatrix, setImpactAssessments])

  const updateAssessment = (initiativeId: string, queueId: string, field: 'impactPercentage' | 'rationale', value: string | number) => {
    setLocalAssessments(prev => 
      prev.map(assessment => 
        assessment.initiativeId === initiativeId && assessment.queueId === queueId
          ? { ...assessment, [field]: value }
          : assessment
      )
    )
  }

  const getAssessment = (initiativeId: string, queueId: string): ImpactAssessment | undefined => {
    return localAssessments.find(a => a.initiativeId === initiativeId && a.queueId === queueId)
  }

  const getInitiativeName = (id: string) => {
    return aiInitiatives.find(i => i.id === id)?.name || 'Unknown Initiative'
  }

  const getQueueName = (id: string) => {
    return supportQueues.find(q => q.id === id)?.name || 'Unknown Queue'
  }

  const getCategoryColor = (initiativeId: string) => {
    const initiative = aiInitiatives.find(i => i.id === initiativeId)
    if (!initiative) return 'bg-gray-100 text-gray-800 border-gray-200'
    
    switch (initiative.category) {
      case 'Copilot Agent':
        return 'bg-blue-100 text-blue-800 border-blue-200'
      case 'Autonomous Agent':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'Robotic Process Automation':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const saveAndContinue = async () => {
    // Validate that all assessments have rationales (0% impact is valid)
    const incompleteAssessments = localAssessments.filter(a => 
      !a.rationale.trim()
    )

    if (incompleteAssessments.length > 0) {
      setError('Please provide rationales for all impact assessments before continuing')
      return
    }

    // Validate percentage ranges
    const invalidPercentages = localAssessments.filter(a => 
      a.impactPercentage < 0 || a.impactPercentage > 100
    )

    if (invalidPercentages.length > 0) {
      setError('Impact percentages must be between 0 and 100')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      // Save the assessments
      setImpactAssessments(localAssessments)

      // Calculate productivity for the next step
      const response = await apiClient.calculateProductivity(
        localAssessments,
        aiInitiatives,
        supportQueues
      )
      
      if (response.success) {
        setCurrentStep(WorkflowStep.Productivity)
      } else {
        setError(response.error || 'Failed to calculate productivity matrix')
      }
    } catch {
      setError('Failed to proceed to next step')
    } finally {
      setIsLoading(false)
    }
  }

  interface BreadcrumbItem {
    label: string
    count?: number
    onClick?: () => void
    active?: boolean
  }

  const breadcrumbs: BreadcrumbItem[] = [
    { label: `Start (${currentUrl})`, onClick: () => setCurrentStep(WorkflowStep.Landing) },
    { label: 'Scope (Agentify Customer Support)', onClick: () => setCurrentStep(WorkflowStep.Scope) },
    { label: `Support Queues (${supportQueues.length}) AI Interventions (${aiInitiatives.length})`, onClick: () => setCurrentStep(WorkflowStep.SupportQueues) },
    { label: 'Impact Assessment', active: true }
  ]

  // Get relevant combinations for the table
  const relevantCombinations = relevanceMatrix.filter(r => r.isRelevant)

  const getTotalImpactForInitiative = (initiativeId: string) => {
    const assessments = localAssessments.filter(a => a.initiativeId === initiativeId)
    return assessments.reduce((sum, a) => sum + a.impactPercentage, 0)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Breadcrumb Navigation */}
      <nav className="border-b px-6 py-4">
        <div className="flex items-center text-sm text-muted-foreground">
          {breadcrumbs.map((crumb, crumbIndex) => (
            <div key={crumbIndex} className="flex items-center">
              {crumbIndex > 0 && <ChevronRight className="h-4 w-4 mx-2" />}

              {crumb.active ? (
                <span className="text-foreground font-medium">
                  {crumb.label}
                  {crumb.count && ` (${crumb.count})`}
                </span>
              ) : (
                <button
                  onClick={crumb.onClick}
                  className="hover:text-foreground transition-colors cursor-pointer"
                >
                  {crumb.label}
                  {crumb.count && ` (${crumb.count})`}
                </button>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Impact Assessment</h1>
            <p className="text-muted-foreground mt-2">
              Estimate the impact percentage and provide rationale for each AI intervention on each support queue
            </p>
          </div>
          <Button 
            onClick={saveAndContinue}
            disabled={isLoading || localAssessments.some(a => !a.rationale.trim())}
            className="px-8"
          >
            {isLoading 
              ? 'Processing...' 
              : localAssessments.some(a => !a.rationale.trim())
                ? 'Complete All Rationales'
                : 'Next: Productivity Summary'
            }
          </Button>
        </div>

        {/* Summary Stats */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Assessment Progress</h3>
            <div className="text-2xl font-bold text-green-600">
              {localAssessments.filter(a => a.rationale.trim()).length}
              <span className="text-sm font-normal text-muted-foreground">
                /{localAssessments.length} complete
              </span>
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Average Impact</h3>
            <div className="text-2xl font-bold text-blue-600">
              {localAssessments.length > 0 
                ? Math.round(localAssessments.reduce((sum, a) => sum + a.impactPercentage, 0) / localAssessments.length)
                : 0
              }%
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2">Highest Expected Impact</h3>
            <div className="text-2xl font-bold text-purple-600">
              {(() => {
                if (localAssessments.length === 0) return '0%'
                
                const initiativeAverages = aiInitiatives.map(initiative => {
                  const assessments = localAssessments.filter(a => a.initiativeId === initiative.id)
                  const avgImpact = assessments.length > 0 
                    ? Math.round(assessments.reduce((sum, a) => sum + a.impactPercentage, 0) / assessments.length)
                    : 0
                  return avgImpact
                })
                
                const maxAverage = Math.max(...initiativeAverages)
                return `${maxAverage}%`
              })()}
            </div>
          </div>
        </section>

        {/* Initiative Summary */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold">Impact Summary by Initiative</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {aiInitiatives.map(initiative => {
              const totalImpact = getTotalImpactForInitiative(initiative.id)
              const allAssessments = localAssessments.filter(a => a.initiativeId === initiative.id)
              const impactedQueuesCount = allAssessments.filter(a => a.impactPercentage > 0).length
              const avgImpact = allAssessments.length > 0 ? Math.round(totalImpact / allAssessments.length) : 0

              return (
                <div key={initiative.id} className="p-4 border rounded-lg space-y-2">
                  <h4 className="font-medium">{initiative.name}</h4>
                  <div className="text-sm text-muted-foreground">
                    {initiative.description.substring(0, 100)}...
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Impacted Queues:</span>
                    <span className="font-medium">{impactedQueuesCount}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Average Impact:</span>
                    <span className="font-medium">{avgImpact}%</span>
                  </div>
                  <div className="flex gap-2">
                    <span className={`text-xs px-2 py-1 rounded border ${getCategoryColor(initiative.id)}`}>
                      {initiative.category}
                    </span>
                    <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-800 border border-gray-200">
                      {initiative.complexity}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-semibold text-blue-900 mb-2">Assessment Guidelines</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Impact percentages should reflect the expected percentage of volume impacted for each support queue</li>
            <li>• Consider implementation complexity, technical feasibility, and business value</li>
            <li>• Provide detailed rationales explaining your impact estimates</li>
            <li>• Percentages will be normalized across queues for each intervention in the final calculations</li>
          </ul>
        </div>

        {/* Impact Assessment Table */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Impact Table</h2>
          
          {relevantCombinations.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium w-1/4">AI Initiative</th>
                      <th className="text-left p-4 font-medium w-1/4">Support Queue</th>
                      <th className="text-center p-4 font-medium w-1/6">Impact Percentage</th>
                      <th className="text-left p-4 font-medium w-1/3">Rationale</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relevantCombinations.map((combination) => {
                      const assessment = getAssessment(combination.initiativeId, combination.queueId)
                      const initiative = aiInitiatives.find(i => i.id === combination.initiativeId)
                      const queue = supportQueues.find(q => q.id === combination.queueId)
                      
                      return (
                        <tr key={`${combination.initiativeId}-${combination.queueId}`} className="border-t">
                          <td className="p-4">
                            <div className="space-y-2">
                              <div className="font-medium">{getInitiativeName(combination.initiativeId)}</div>
                              {initiative && (
                                <div className="flex gap-2">
                                  <span className={`text-xs px-2 py-1 rounded border ${getCategoryColor(combination.initiativeId)}`}>
                                    {initiative.category}
                                  </span>
                                  <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-800 border border-gray-200">
                                    {initiative.complexity}
                                  </span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="space-y-1">
                              <div className="font-medium">{getQueueName(combination.queueId)}</div>
                              {queue && (
                                <div className="text-sm text-muted-foreground">
                                  {queue.description.length > 60 
                                    ? `${queue.description.substring(0, 60)}...`
                                    : queue.description
                                  }
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="flex items-center justify-center">
                              <div className="relative">
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  value={assessment?.impactPercentage || 0}
                                  onChange={(e) => updateAssessment(
                                    combination.initiativeId, 
                                    combination.queueId, 
                                    'impactPercentage', 
                                    parseInt(e.target.value) || 0
                                  )}
                                  className="w-20 text-center"
                                />
                                <span className="absolute right-2 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                                  %
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4">
                            <textarea
                              value={assessment?.rationale || ''}
                              onChange={(e) => updateAssessment(
                                combination.initiativeId, 
                                combination.queueId, 
                                'rationale', 
                                e.target.value
                              )}
                              placeholder="Explain why this intervention will have this impact on this queue..."
                              className="w-full h-20 p-2 border rounded-md resize-none text-sm"
                            />
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              No relevant intervention-queue combinations found
            </div>
          )}
        </section>

      </main>
    </div>
  )
}