'use client'

import { useState, useEffect } from 'react'
import { useAtom } from 'jotai'
import { ChevronRight, Plus, Trash2, Edit } from 'lucide-react'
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
  Tabs, 
  TabsList, 
  TabsTrigger, 
  TabsContent 
} from '@/components/ui/tabs'
import { 
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  // DialogTrigger, // Removed - not used in this component
} from '@/components/ui/dialog'
import {
  supportQueuesAtom,
  aiInitiativesAtom,
  interventionRelevanceAtom,
  impactAssessmentsAtom,
  companyAnalysisAtom,
  currentStepAtom,
  currentUrlAtom,
  WorkflowStep,
  isLoadingAtom,
  setErrorAtom
} from '@/stores'
import { apiClient, type SupportQueue, type AIInitiative, type InterventionRelevance } from '@/lib/api'

export function SupportQueuesPage() {
  const [supportQueues, setSupportQueues] = useAtom(supportQueuesAtom)
  const [aiInitiatives, setAiInitiatives] = useAtom(aiInitiativesAtom)
  const [relevanceMatrix, setRelevanceMatrix] = useAtom(interventionRelevanceAtom)
  const [, setImpactAssessments] = useAtom(impactAssessmentsAtom)
  const [companyAnalysis] = useAtom(companyAnalysisAtom)
  const [currentUrl] = useAtom(currentUrlAtom)

  const [, setCurrentStep] = useAtom(currentStepAtom)
  const [isLoading, setIsLoading] = useAtom(isLoadingAtom)
  const [, setError] = useAtom(setErrorAtom)

  const [activeTab, setActiveTab] = useState('queues')
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ type: 'queue' | 'initiative', id: string } | null>(null)
  const [newQueueForm, setNewQueueForm] = useState({ name: '', description: '' })
  const [editingQueue, setEditingQueue] = useState<SupportQueue | null>(null)
  const [showQueueDialog, setShowQueueDialog] = useState(false)
  const [newInitiativeForm, setNewInitiativeForm] = useState<{
    name: string
    description: string
    complexity: 'Quick Win' | 'Moderate' | 'High'
    category: 'Copilot Agent' | 'Autonomous Agent' | 'Robotic Process Automation'
  }>({
    name: '',
    description: '',
    complexity: 'Quick Win',
    category: 'Copilot Agent'
  })
  const [editingInitiative, setEditingInitiative] = useState<AIInitiative | null>(null)
  const [showInitiativeDialog, setShowInitiativeDialog] = useState(false)

  // Load data when component mounts
  useEffect(() => {
    const loadData = async () => {
      if (supportQueues.length === 0 || aiInitiatives.length === 0) {
        setIsLoading(true)
        try {
          // Generate support queues first
          const companyReport = companyAnalysis?.scope || 'Company analysis from session'
          const queuesResponse = await apiClient.generateSupportQueues(companyReport)

          if (!queuesResponse.success || !queuesResponse.data) {
            setError('Failed to generate support queues')
            return
          }

          setSupportQueues(queuesResponse.data)

          // Generate AI interventions using the company name and generated queues
          const companyName = companyAnalysis?.companyName || companyAnalysis?.legalName || 'Unknown Company'
          const initiativesResponse = await apiClient.generateAIInterventions(companyName, queuesResponse.data)

          if (!initiativesResponse.success || !initiativesResponse.data) {
            setError('Failed to generate AI interventions')
            return
          }

          setAiInitiatives(initiativesResponse.data)

          // Initialize relevance matrix (all relevant by default)
          const matrix: InterventionRelevance[] = []
          for (const initiative of initiativesResponse.data) {
            for (const queue of queuesResponse.data) {
              matrix.push({
                initiativeId: initiative.id,
                queueId: queue.id,
                isRelevant: true
              })
            }
          }
          setRelevanceMatrix(matrix)
        } catch {
          setError('Failed to load support queues and AI interventions')
        } finally {
          setIsLoading(false)
        }
      }
    }

    loadData()
  }, [companyAnalysis, setSupportQueues, setAiInitiatives, setRelevanceMatrix, setIsLoading, setError, supportQueues.length, aiInitiatives.length])

  const toggleRelevance = (initiativeId: string, queueId: string) => {
    const updatedMatrix = relevanceMatrix.map(item => 
      item.initiativeId === initiativeId && item.queueId === queueId
        ? { ...item, isRelevant: !item.isRelevant }
        : item
    )
    setRelevanceMatrix(updatedMatrix)
  }

  const isRelevant = (initiativeId: string, queueId: string) => {
    const item = relevanceMatrix.find(r => r.initiativeId === initiativeId && r.queueId === queueId)
    return item?.isRelevant ?? true
  }

  const handleSaveQueue = () => {
    if (!newQueueForm.name.trim()) return

    if (editingQueue) {
      // Update existing queue
      const updatedQueues = supportQueues.map(queue => 
        queue.id === editingQueue.id 
          ? { ...queue, name: newQueueForm.name, description: newQueueForm.description }
          : queue
      )
      setSupportQueues(updatedQueues)
    } else {
      // Add new queue
      const newQueue: SupportQueue = {
        id: `queue_${Date.now()}`,
        name: newQueueForm.name,
        description: newQueueForm.description
      }

      setSupportQueues([...supportQueues, newQueue])

      // Add relevance entries for all existing initiatives
      const newRelevanceEntries: InterventionRelevance[] = aiInitiatives.map(initiative => ({
        initiativeId: initiative.id,
        queueId: newQueue.id,
        isRelevant: true
      }))

      setRelevanceMatrix([...relevanceMatrix, ...newRelevanceEntries])
    }

    // Reset form and close dialog
    setNewQueueForm({ name: '', description: '' })
    setEditingQueue(null)
    setShowQueueDialog(false)
  }

  const openAddQueueDialog = () => {
    setNewQueueForm({ name: '', description: '' })
    setEditingQueue(null)
    setShowQueueDialog(true)
  }

  const openEditQueueDialog = (queue: SupportQueue) => {
    setNewQueueForm({ name: queue.name, description: queue.description })
    setEditingQueue(queue)
    setShowQueueDialog(true)
  }

  const handleSaveInitiative = () => {
    if (!newInitiativeForm.name.trim()) return

    const productivityGains = {
      'Copilot Agent': 10,
      'Autonomous Agent': 40,
      'Robotic Process Automation': 20
    }

    if (editingInitiative) {
      // Update existing initiative
      const updatedInitiatives = aiInitiatives.map(initiative => 
        initiative.id === editingInitiative.id 
          ? { 
              ...initiative, 
              name: newInitiativeForm.name, 
              description: newInitiativeForm.description,
              complexity: newInitiativeForm.complexity,
              category: newInitiativeForm.category,
              productivityGain: productivityGains[newInitiativeForm.category]
            }
          : initiative
      )
      setAiInitiatives(updatedInitiatives)
    } else {
      // Add new initiative
      const newInitiative: AIInitiative = {
        id: `initiative_${Date.now()}`,
        name: newInitiativeForm.name,
        description: newInitiativeForm.description,
        complexity: newInitiativeForm.complexity,
        category: newInitiativeForm.category,
        productivityGain: productivityGains[newInitiativeForm.category]
      }

      setAiInitiatives([...aiInitiatives, newInitiative])

      // Add relevance entries for all existing queues
      const newRelevanceEntries: InterventionRelevance[] = supportQueues.map(queue => ({
        initiativeId: newInitiative.id,
        queueId: queue.id,
        isRelevant: true
      }))

      setRelevanceMatrix([...relevanceMatrix, ...newRelevanceEntries])
    }

    // Reset form and close dialog
    setNewInitiativeForm({
      name: '',
      description: '',
      complexity: 'Quick Win',
      category: 'Copilot Agent'
    })
    setEditingInitiative(null)
    setShowInitiativeDialog(false)
  }

  const openAddInitiativeDialog = () => {
    setNewInitiativeForm({
      name: '',
      description: '',
      complexity: 'Quick Win',
      category: 'Copilot Agent'
    })
    setEditingInitiative(null)
    setShowInitiativeDialog(true)
  }

  const openEditInitiativeDialog = (initiative: AIInitiative) => {
    setNewInitiativeForm({
      name: initiative.name,
      description: initiative.description,
      complexity: initiative.complexity,
      category: initiative.category
    })
    setEditingInitiative(initiative)
    setShowInitiativeDialog(true)
  }

  const confirmDelete = (type: 'queue' | 'initiative', id: string) => {
    setShowDeleteConfirm({ type, id })
  }

  const executeDelete = () => {
    if (!showDeleteConfirm) return

    const { type, id } = showDeleteConfirm

    if (type === 'queue') {
      setSupportQueues(supportQueues.filter(q => q.id !== id))
      setRelevanceMatrix(relevanceMatrix.filter(r => r.queueId !== id))
    } else {
      setAiInitiatives(aiInitiatives.filter(i => i.id !== id))
      setRelevanceMatrix(relevanceMatrix.filter(r => r.initiativeId !== id))
    }

    setShowDeleteConfirm(null)
  }

  const handleNext = async () => {
    setIsLoading(true)
    setError(null)

    try {
      // Get relevant interventions and queues
      const relevantInterventions = aiInitiatives.filter(initiative => 
        relevanceMatrix.some(r => r.initiativeId === initiative.id && r.isRelevant)
      )
      const relevantQueues = supportQueues.filter(queue => 
        relevanceMatrix.some(r => r.queueId === queue.id && r.isRelevant)
      )



      if (relevantInterventions.length === 0 || relevantQueues.length === 0) {
        setError('Please select at least one relevant intervention-queue combination')
        return
      }

      // Calculate impact rationale for the next step
      const companyName = companyAnalysis?.companyName || companyAnalysis?.legalName || 'Unknown Company'
      const response = await apiClient.calculateImpactRationale(
        companyName,
        relevantInterventions,
        relevantQueues
      )
      
      if (response.success) {
        setImpactAssessments(response.data || [])
        setCurrentStep(WorkflowStep.ImpactRationale)
      } else {
        setError(response.error || 'Failed to calculate impact rationale')
      }
    } catch {
      setError('Failed to proceed to next step')
    } finally {
      setIsLoading(false)
    }
  }

  // Calculate button state
  const relevantInitiatives = aiInitiatives.filter(initiative => 
    relevanceMatrix.some(r => r.initiativeId === initiative.id && r.isRelevant)
  )
  const relevantQueues = supportQueues.filter(queue => 
    relevanceMatrix.some(r => r.queueId === queue.id && r.isRelevant)
  )
  const isButtonDisabled = relevantInitiatives.length === 0 || relevantQueues.length === 0

  const breadcrumbs = [
    { label: `Start (${currentUrl})`, onClick: () => setCurrentStep(WorkflowStep.Landing) },
    { label: 'Scope (Agentify Customer Support)', onClick: () => setCurrentStep(WorkflowStep.Scope) },
    { label: 'Support Queues', active: true }
  ]

  const getCategoryColor = (category: string) => {
    switch (category) {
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
      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Support Queues</h1>
            <p className="text-muted-foreground mt-2">
              Configure support queues, AI interventions for the queues, and which AI interventions are relevant for each support queue.
            </p>
          </div>
          <Button 
            onClick={handleNext}
            loading={isLoading}
            disabled={isButtonDisabled}
            className="px-8"
          >
            {isLoading ? 'Processing...' : 'Next: Impact Assessment'}
          </Button>
        </div>


        {/* Configuration Tabs */}
        <section>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="queues">
                Support Queues ({supportQueues.length})
              </TabsTrigger>
              <TabsTrigger value="initiatives">
                AI Interventions ({aiInitiatives.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="queues" className="space-y-4 mt-6">
              {/* Support Queues Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Existing Queues */}
                {supportQueues.map(queue => (
                  <div key={queue.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold">{queue.name}</h3>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => openEditQueueDialog(queue)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => confirmDelete('queue', queue.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {queue.description}
                    </p>
                  </div>
                ))}

                {/* Add New Queue */}
                <div 
                  className="p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-muted-foreground/50 transition-colors"
                  onClick={openAddQueueDialog}
                >
                  <div className="text-center space-y-3">
                    <Plus className="h-8 w-8 mx-auto text-muted-foreground" />
                    <h3 className="font-semibold">Add Support Queue</h3>
                    <p className="text-sm text-muted-foreground">
                      Create a new support queue
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="initiatives" className="space-y-4 mt-6">
              {/* AI Initiatives Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Existing Initiatives */}
                {aiInitiatives.map(initiative => (
                  <div key={initiative.id} className="p-4 border rounded-lg space-y-3">
                    <div className="flex justify-between items-start">
                      <h3 className="font-semibold">{initiative.name}</h3>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => openEditInitiativeDialog(initiative)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="destructive"
                          size="icon"
                          className="h-6 w-6"
                          onClick={() => confirmDelete('initiative', initiative.id)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {initiative.description}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <span className={`text-xs px-2 py-1 rounded border ${getCategoryColor(initiative.category)}`}>
                        {initiative.category}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-800 border border-gray-200">
                        {initiative.complexity}
                      </span>
                      <span className="text-xs px-2 py-1 rounded bg-yellow-100 text-yellow-800 border border-yellow-200">
                        {initiative.productivityGain}% Gain
                      </span>
                    </div>
                  </div>
                ))}

                {/* Add New Initiative */}
                <div 
                  className="p-4 border-2 border-dashed border-muted-foreground/25 rounded-lg cursor-pointer hover:border-muted-foreground/50 transition-colors"
                  onClick={openAddInitiativeDialog}
                >
                  <div className="text-center space-y-3">
                    <Plus className="h-8 w-8 mx-auto text-muted-foreground" />
                    <h3 className="font-semibold">Add AI Intervention</h3>
                    <p className="text-sm text-muted-foreground">
                      Create a new AI intervention
                    </p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </section>

        {/* Intervention Relevance Matrix */}
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">Relevance Matrix</h2>
          
          {supportQueues.length > 0 && aiInitiatives.length > 0 ? (
            <div className="border rounded-lg overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left p-4 font-medium min-w-[250px]">AI Interventions</th>
                      {supportQueues.map(queue => (
                        <th key={queue.id} className="text-center p-4 font-medium min-w-[120px]">
                          <div className="space-y-1">
                            <div className="font-medium">{queue.name}</div>
                            <div className="text-xs text-muted-foreground font-normal">
                              {queue.description.substring(0, 50)}...
                            </div>
                          </div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {aiInitiatives.map(initiative => (
                      <tr key={initiative.id} className="border-t">
                        <td className="p-4">
                          <div className="space-y-2">
                            <div className="font-medium">{initiative.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {initiative.description.substring(0, 100)}...
                            </div>
                            <div className="flex gap-2">
                              <span className={`text-xs px-2 py-1 rounded border ${getCategoryColor(initiative.category)}`}>
                                {initiative.category}
                              </span>
                              <span className="text-xs px-2 py-1 rounded bg-gray-100 text-gray-800 border border-gray-200">
                                {initiative.complexity}
                              </span>
                            </div>
                          </div>
                        </td>
                        {supportQueues.map(queue => (
                          <td key={queue.id} className="p-4 text-center">
                            <button
                              onClick={() => toggleRelevance(initiative.id, queue.id)}
                              className={`w-8 h-8 rounded-full border-2 transition-colors ${
                                isRelevant(initiative.id, queue.id)
                                  ? 'bg-green-500 border-green-500 text-white'
                                  : 'bg-gray-200 border-gray-300 text-gray-500'
                              }`}
                            >
                              {isRelevant(initiative.id, queue.id) ? '✓' : '○'}
                            </button>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              {isLoading ? 'Loading matrix...' : 'No data available for matrix'}
            </div>
          )}
        </section>

        {/* Queue Add/Edit Dialog */}
        <Dialog open={showQueueDialog} onOpenChange={setShowQueueDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingQueue ? 'Edit Support Queue' : 'Add Support Queue'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Queue Name</label>
                <Input
                  value={newQueueForm.name}
                  onChange={(e) => setNewQueueForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Technical Support"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={newQueueForm.description}
                  onChange={(e) => setNewQueueForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe the types of inquiries this queue handles..."
                  className="w-full h-20 p-2 border rounded-md resize-none"
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowQueueDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSaveQueue}
                  disabled={!newQueueForm.name.trim()}
                >
                  {editingQueue ? 'Update Queue' : 'Add Queue'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Initiative Add/Edit Dialog */}
        <Dialog open={showInitiativeDialog} onOpenChange={setShowInitiativeDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingInitiative ? 'Edit AI Intervention' : 'Add AI Intervention'}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Intervention Name</label>
                <Input
                  value={newInitiativeForm.name}
                  onChange={(e) => setNewInitiativeForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="e.g., Automated Ticket Routing"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Description</label>
                <textarea
                  value={newInitiativeForm.description}
                  onChange={(e) => setNewInitiativeForm(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe how this AI intervention works..."
                  className="w-full h-20 p-2 border rounded-md resize-none"
                />
              </div>
              <div>
                <label className="text-sm font-medium">Implementation Complexity</label>
                <Select 
                  value={newInitiativeForm.complexity} 
                  onValueChange={(value) => setNewInitiativeForm(prev => ({ ...prev, complexity: value as typeof prev.complexity }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Quick Win">Quick Win (2-4 months)</SelectItem>
                    <SelectItem value="Moderate">Moderate (4-6 months)</SelectItem>
                    <SelectItem value="High">High (6-9+ months)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium">AI Initiative Category</label>
                <Select 
                  value={newInitiativeForm.category} 
                  onValueChange={(value) => setNewInitiativeForm(prev => ({ ...prev, category: value as typeof prev.category }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Copilot Agent">Copilot Agent (10% Productivity)</SelectItem>
                    <SelectItem value="Autonomous Agent">Autonomous Agent (40% Productivity)</SelectItem>
                    <SelectItem value="Robotic Process Automation">RPA (20% Productivity)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowInitiativeDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSaveInitiative}
                  disabled={!newInitiativeForm.name.trim()}
                >
                  {editingInitiative ? 'Update Intervention' : 'Add Intervention'}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        {showDeleteConfirm && (
          <Dialog open={!!showDeleteConfirm} onOpenChange={() => setShowDeleteConfirm(null)}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Deletion</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <p className="text-muted-foreground">
                  Are you sure you want to delete this {showDeleteConfirm?.type}? This will remove all associated data from the matrix and cannot be undone.
                </p>
                <div className="flex gap-2 justify-end">
                  <Button variant="outline" onClick={() => setShowDeleteConfirm(null)}>
                    Cancel
                  </Button>
                  <Button variant="destructive" onClick={executeDelete}>
                    Delete
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        )}
      </main>
    </div>
  )
}