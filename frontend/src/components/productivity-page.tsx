'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { ChevronRight, Download, RotateCcw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { 
  supportQueuesAtom,
  aiInitiativesAtom,
  impactAssessmentsAtom,
  currentUrlAtom,
  currentStepAtom,
  WorkflowStep,
  resetWorkflowAtom
} from '@/stores'
import { apiClient } from '@/lib/api'
interface ProductivityResult {
  initiativeId: string
  queueId: string
  softmaxImpact: number
  productivityGain: number
  finalProductivity: number
}

export function ProductivityPage() {
  const [supportQueues] = useAtom(supportQueuesAtom)
  const [aiInitiatives] = useAtom(aiInitiativesAtom)
  const [impactAssessments] = useAtom(impactAssessmentsAtom)
  const [currentUrl] = useAtom(currentUrlAtom)
  const [, setCurrentStep] = useAtom(currentStepAtom)
  const [, resetWorkflow] = useAtom(resetWorkflowAtom)

  const [productivityMatrix, setProductivityMatrix] = useState<ProductivityResult[]>([])

  // Fetch productivity data from backend when component mounts
  useEffect(() => {
    const fetchProductivityData = async () => {
      if (impactAssessments.length === 0 || aiInitiatives.length === 0) return

      try {
        const response = await apiClient.calculateProductivity(
          impactAssessments,
          aiInitiatives,
          supportQueues
        )

        if (response.success && response.data && response.data.productivityMatrix) {
          // Transform backend data
          const results: ProductivityResult[] = []
          response.data.productivityMatrix.forEach(intervention => {
            const initiative = aiInitiatives.find(i => i.name === intervention.intervention)
            if (!initiative) return

            if (intervention.impactOnQueues) {
              intervention.impactOnQueues.forEach((queueData: {queue: string; normalizedImpact: number; productivityImpact: number}) => {
                const queue = supportQueues.find(q => q.name === queueData.queue)
                if (!queue) return

                results.push({
                  initiativeId: initiative.id,
                  queueId: queue.id,
                  softmaxImpact: queueData.normalizedImpact / 100,
                  productivityGain: intervention.productivityGain * 100,
                  finalProductivity: queueData.productivityImpact
                })
              })
            }
          })
          setProductivityMatrix(results)
        }
      } catch (error) {
        console.error('Failed to fetch productivity data:', error)
        // Fallback to client-side calculation if backend fails
        const results: ProductivityResult[] = []
        impactAssessments.forEach(assessment => {
          const initiative = aiInitiatives.find(i => i.id === assessment.initiativeId)
          const queue = supportQueues.find(q => q.id === assessment.queueId)
          
          if (!initiative || !queue) return

          const productivityGain = initiative.productivityGain
          const finalProductivity = (assessment.impactPercentage / 100) * productivityGain

          results.push({
            initiativeId: initiative.id,
            queueId: assessment.queueId,
            softmaxImpact: assessment.impactPercentage / 100,
            productivityGain,
            finalProductivity
          })
        })
        setProductivityMatrix(results)
      }
    }

    fetchProductivityData()
  }, [impactAssessments, aiInitiatives, supportQueues])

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

  const exportResults = () => {
    const exportData = {
      analysis: {
        companyUrl: currentUrl,
        timestamp: new Date().toISOString(),
        totalInitiatives: aiInitiatives.length,
        totalQueues: supportQueues.length,
        totalAssessments: impactAssessments.length
      },
      initiatives: aiInitiatives,
      supportQueues: supportQueues,
      impactAssessments: impactAssessments,
      productivityMatrix: productivityMatrix
    }

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `apex-analysis-${currentUrl.replace(/[^a-zA-Z0-9]/g, '-')}-${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const startNewAnalysis = () => {
    resetWorkflow()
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
    { label: 'Impact Assessment', onClick: () => setCurrentStep(WorkflowStep.ImpactRationale) },
    { label: 'Productivity', active: true }
  ]

  // Group results by initiative for better display
  const initiativeGroups = aiInitiatives.map(initiative => ({
    initiative,
    results: productivityMatrix.filter(r => r.initiativeId === initiative.id)
  })).filter(group => group.results.length > 0)

  // Calculate summary statistics
  // Total productivity is now the sum of expected productivities from initiative performance summary
  const totalProductivity = initiativeGroups.reduce((sum, { results }) => {
    const totalImpact = results.reduce((sum, r) => sum + r.finalProductivity, 0)
    const avgImpact = results.length > 0 ? totalImpact / results.length : 0
    return sum + avgImpact
  }, 0)
  const averageProductivity = productivityMatrix.length > 0 ? productivityMatrix.reduce((sum, result) => sum + result.finalProductivity, 0) / productivityMatrix.length : 0
  const maxProductivity = Math.max(...productivityMatrix.map(r => r.finalProductivity), 0)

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
            <h1 className="text-3xl font-bold">Productivity Summary</h1>
            <p className="text-muted-foreground mt-2">
              Final productivity impact calculations using normalization and category-based gains
            </p>
          </div>
          <div className="flex gap-3">
            <Button variant="outline" onClick={exportResults}>
              <Download className="h-4 w-4 mr-2" />
              Export Results
            </Button>
            <Button onClick={startNewAnalysis}>
              <RotateCcw className="h-4 w-4 mr-2" />
              New Analysis
            </Button>
          </div>
        </div>

        {/* Summary Cards */}
        <section className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2 text-green-600">Total Productivity Improvement</h3>
            <div className="text-2xl font-bold">
              {totalProductivity.toFixed(2)}%
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2 text-orange-600">Total Initiatives</h3>
            <div className="text-2xl font-bold">
              {aiInitiatives.length}
            </div>
          </div>
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2 text-purple-600">Highest Productivity Per Queue</h3>
            <div className="text-2xl font-bold">
              {maxProductivity.toFixed(2)}%
            </div>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold mb-2 text-blue-600">Average Impact Per Initiative</h3>
            <div className="text-2xl font-bold">
              {averageProductivity.toFixed(2)}%
            </div>
          </div>


        </section>

        {/* Recommendations */}
        <section className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h3 className="font-semibold text-green-900 mb-3">Recommendations</h3>
          <div className="text-sm text-green-800 space-y-2">
            {maxProductivity > 5 && (
              <p>• <strong>High Impact Opportunity:</strong> Focus on implementing the highest-impact interventions first (&gt;5% productivity gain)</p>
            )}
            {aiInitiatives.some(i => i.complexity === 'Quick Win') && (
              <p>• <strong>Quick Wins:</strong> Prioritize Quick Win implementations (2-4 months) for faster ROI</p>
            )}
            {averageProductivity > 2 && (
              <p>• <strong>Strong Portfolio:</strong> Your initiative portfolio shows strong potential with {totalProductivity.toFixed(2)}% expected productivity gain</p>
            )}
            <p>• <strong>Implementation:</strong> Consider phased rollout starting with highest-impact, lowest-complexity initiatives</p>
            <p>• <strong>Monitoring:</strong> Establish baseline metrics for each support queue before implementation to track actual vs. projected gains</p>
          </div>
        </section>

        {/* Initiative Performance Summary */}
        <section className="space-y-4">
          <h3 className="text-lg font-semibold">Initiative Performance Summary</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {initiativeGroups.map(({ initiative, results }) => {
              const totalImpact = results.reduce((sum, r) => sum + r.finalProductivity, 0)
              const avgImpact = results.length > 0 ? totalImpact / results.length : 0
              const maxImpact = Math.max(...results.map(r => r.finalProductivity), 0)

              return (
                <div key={initiative.id} className="p-4 border rounded-lg space-y-3">
                  <div className="space-y-2">
                    <h4 className="font-medium">{initiative.name}</h4>
                    <div className="text-sm text-muted-foreground">
                      {initiative.description.substring(0, 100)}...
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
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expected Impact:</span>
                      <span className="font-bold text-green-600">{avgImpact.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Max Impact:</span>
                      <span className="font-medium">{maxImpact.toFixed(2)}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Affected Queues:</span>
                      <span className="font-medium">{results.filter(r => {
                        const originalImpact = impactAssessments.find(a => 
                          a.initiativeId === r.initiativeId && a.queueId === r.queueId
                        )?.impactPercentage || 0
                        return originalImpact > 0
                      }).length}</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Detailed Productivity Table */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Detailed Productivity Matrix</h2>
          
          {productivityMatrix.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium">AI Initiative</th>
                      <th className="text-left p-4 font-medium">Support Queue</th>
                      <th className="text-center p-4 font-medium">Original Impact</th>
                      <th className="text-center p-4 font-medium">Normalization Factor</th>
                      <th className="text-center p-4 font-medium">Expected Gain</th>
                      <th className="text-center p-4 font-medium">Final Productivity</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productivityMatrix.map((result) => {
                      const initiative = aiInitiatives.find(i => i.id === result.initiativeId)
                      const originalImpact = impactAssessments.find(a => 
                        a.initiativeId === result.initiativeId && a.queueId === result.queueId
                      )?.impactPercentage || 0

                      return (
                        <tr key={`${result.initiativeId}-${result.queueId}`} className="border-t">
                          <td className="p-4">
                            <div className="space-y-2">
                              <div className="font-medium">{getInitiativeName(result.initiativeId)}</div>
                              {initiative && (
                                <span className={`text-xs px-2 py-1 rounded border ${getCategoryColor(result.initiativeId)}`}>
                                  {initiative.category}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="p-4">
                            <div className="font-medium">{getQueueName(result.queueId)}</div>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-muted-foreground">{originalImpact}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="font-mono">{(result.softmaxImpact * 100).toFixed(1)}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-blue-600 font-medium">{result.productivityGain}%</span>
                          </td>
                          <td className="p-4 text-center">
                            <span className="text-lg font-bold text-green-600">
                              {result.finalProductivity.toFixed(2)}%
                            </span>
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
              No productivity data available
            </div>
          )}
        </section>
        
        {/* Methodology Explanation */}
        <section className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-3">Calculation Methodology</h3>
          <div className="text-sm text-blue-800 space-y-2">
            <p><strong>Step 1:</strong> Softmax normalization applied to impact percentages for each AI initiative across all support queues (ensures total = 100% per initiative)</p>
            <p><strong>Step 2:</strong> Category-based productivity gains applied: Copilot Agent (10%), Autonomous Agent (40%), RPA (20%)</p>
            <p><strong>Step 3:</strong> Final productivity = (Productivity Gain × Softmax Normalization Factor) × 100</p>
            <p><strong>Result:</strong> Normalized productivity impact that can be directly compared across initiatives and queues</p>
          </div>
        </section>


      </main>
    </div>
  )
}