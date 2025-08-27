import { useAtom } from 'jotai'
import { showHelpModalAtom } from '@/stores'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export function HelpModal() {
  const [showHelpModal, setShowHelpModal] = useAtom(showHelpModalAtom)

  return (
    <Dialog open={showHelpModal} onOpenChange={setShowHelpModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>APEX - Automated Process Excellence</DialogTitle>
          <DialogDescription asChild>
            <div className="space-y-3 text-sm text-muted-foreground">
              <p>
                This application helps you analyze a company&apos;s website to identify AI-driven process improvement opportunities.
              </p>
              <p>
                Simply enter a company&apos;s domain name (e.g. google.com) to begin. The system will use an agent to crawl the company website information and guide you through analysis of AI interventions for process improvements, e.g. for customer support optimization.
              </p>
              <p>
                Navigate through scope definition, support queue analysis, impact assessment, and productivity calculations to quantify potential improvements from AI implementations.
              </p>
            </div>
          </DialogDescription>
        </DialogHeader>
      </DialogContent>
    </Dialog>
  )
}