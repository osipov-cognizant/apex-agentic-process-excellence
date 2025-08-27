'use client'

import { useAtom } from 'jotai'
import { Settings, Zap, ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { showSetupModalAtom, showSettingsAtom } from '@/stores'

export function SetupModal() {
  const [showSetupModal, setShowSetupModal] = useAtom(showSetupModalAtom)
  const [, setShowSettings] = useAtom(showSettingsAtom)

  const handleGoToSettings = () => {
    setShowSetupModal(false)
    setShowSettings(true)
  }

  const handleCancel = () => {
    setShowSetupModal(false)
  }

  return (
    <Dialog open={showSetupModal} onOpenChange={setShowSetupModal}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-yellow-500" />
            Almost Ready!
          </DialogTitle>
          <DialogDescription className="text-base">
            You need to configure your AI provider before you can start analyzing companies.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">What you&apos;ll need:</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• An API key from OpenAI or Google Gemini</li>
              <li>• About 30 seconds to set up</li>
              <li>• The key is stored securely in your browser session</li>
            </ul>
          </div>
          
          <div className="flex gap-3 pt-2">
            <Button 
              onClick={handleGoToSettings}
              className="flex-1 flex items-center gap-2"
            >
              <Settings className="h-4 w-4" />
              Configure Now
              <ArrowRight className="h-4 w-4" />
            </Button>
            <Button 
              variant="outline" 
              onClick={handleCancel}
              className="px-6"
            >
              Cancel
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}