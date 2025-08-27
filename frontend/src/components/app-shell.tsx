'use client'

import { useAtom } from 'jotai'
import { LandingPage } from '@/components/landing-page'
import { SettingsPage } from '@/components/settings-page'
import { ScopePage } from '@/components/scope-page'
import { SupportQueuesPage } from '@/components/support-queues-page'
import { ImpactRationalePage } from '@/components/impact-rationale-page'
import { ProductivityPage } from '@/components/productivity-page'
import { 
  currentStepAtom, 
  showSettingsAtom,
  WorkflowStep,
  errorAtom,
  isLoadingAtom
} from '@/stores'
import { LoadingModal } from '@/components/loading-modal'

export function AppShell() {
  const [currentStep] = useAtom(currentStepAtom)
  const [showSettings] = useAtom(showSettingsAtom)
  const [error] = useAtom(errorAtom)
  const [isLoading] = useAtom(isLoadingAtom)

  // Debug logging
  console.log('AppShell render:', { showSettings, currentStep, error, isLoading })

  // Show settings page if opened
  if (showSettings) {
    console.log('Rendering SettingsPage')
    return (
      <>
        <SettingsPage />
        <LoadingModal />
      </>
    )
  }

  // Show error state if there's an error
  if (error && !isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4 max-w-md">
          <h2 className="text-xl font-semibold text-destructive">Error</h2>
          <p className="text-muted-foreground">{error}</p>
          <button 
            onClick={() => window.location.reload()}
            className="text-primary hover:underline"
          >
            Try again
          </button>
        </div>
      </div>
    )
  }

  // Render the appropriate page with loading modal overlay
  let currentPage
  switch (currentStep) {
    case WorkflowStep.Scope:
      currentPage = <ScopePage />
      break
    case WorkflowStep.SupportQueues:
      currentPage = <SupportQueuesPage />
      break
    case WorkflowStep.ImpactRationale:
      currentPage = <ImpactRationalePage />
      break
    case WorkflowStep.Productivity:
      currentPage = <ProductivityPage />
      break
    case WorkflowStep.Landing:
    default:
      currentPage = <LandingPage />
      break
  }

  return (
    <>
      {currentPage}
      <LoadingModal />
    </>
  )
}