'use client'

import { ApexLogo } from '@/components/apex-logo'
import { useAtom } from 'jotai'
import { isLoadingAtom } from '@/stores'
import { useState, useEffect } from 'react'

const LOADING_PHRASES = [
  "Consulting the neural networks...",
  "Embedding insights into vector space...",
  "Optimizing transformer attention heads...",
  "Tokenizing your company's potential...",
  "Computing multimodal embeddings...",
  "Backpropagating through business logic...",
  "Sampling from probability distributions...",
  "Aligning AI with human values...",
  "Orchestrating emergent behaviors...",
  "Synthesizing cross-modal representations...",
  "Calibrating algorithmic reasoning...",
  "Distilling knowledge from foundation models...",
  "Quantizing neural pathways...",
  "Orchestrating attention mechanisms...",
  "Inferencing at the edge of possibility...",
  "Scaling transformer architectures..."
]

export function LoadingModal() {
  const [isLoading] = useAtom(isLoadingAtom)
  const [currentPhraseIndex, setCurrentPhraseIndex] = useState(0)
  const [animationClass, setAnimationClass] = useState('slide-in-right')

  // Cycle through phrases every 2.5 seconds
  useEffect(() => {
    if (!isLoading) return

    const interval = setInterval(() => {
      // Trigger slide-out animation
      setAnimationClass('slide-out-left')
      
      // After slide-out completes, change phrase and slide in from right
      setTimeout(() => {
        setCurrentPhraseIndex(prev => (prev + 1) % LOADING_PHRASES.length)
        setAnimationClass('slide-in-right')
      }, 300)
    }, 2500)

    return () => clearInterval(interval)
  }, [isLoading])

  // Reset to first phrase when loading starts
  useEffect(() => {
    if (isLoading) {
      setCurrentPhraseIndex(0)
      setAnimationClass('slide-in-right')
    }
  }, [isLoading])

  if (!isLoading) {
    return null
  }

  return (
    <>
      <style jsx>{`
        .slide-in-right {
          animation: slideInRight 0.3s ease-in-out forwards;
        }
        
        .slide-out-left {
          animation: slideOutLeft 0.3s ease-in-out forwards;
        }
        
        @keyframes slideInRight {
          from {
            transform: translateX(100%);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        
        @keyframes slideOutLeft {
          from {
            transform: translateX(0);
            opacity: 1;
          }
          to {
            transform: translateX(-100%);
            opacity: 0;
          }
        }
      `}</style>
      
      <div className="fixed inset-0 z-[60] flex items-center justify-center">
        {/* Transparent backdrop */}
        <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
        
        {/* Logo container */}
        <div className="relative z-10 flex flex-col items-center justify-center space-y-6">
          <ApexLogo 
            variant="loading" 
            size="large"
            className="drop-shadow-lg"
          />
          <div className="text-center">
            {/* Phrase container with sliding animation */}
            <div className="min-h-[1.75rem] overflow-hidden relative w-96">
              <p 
                className={`text-lg font-medium text-foreground/80 ${animationClass}`}
                key={currentPhraseIndex}
              >
                {LOADING_PHRASES[currentPhraseIndex]}
              </p>
            </div>
            <div className="mt-2 flex items-center justify-center space-x-1">
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.3s]"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce [animation-delay:-0.15s]"></div>
              <div className="w-2 h-2 bg-primary rounded-full animate-bounce"></div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

export default LoadingModal