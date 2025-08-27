'use client'

import { useEffect, useRef } from 'react'
import { useAtom } from 'jotai'
import { 
  llmConfigAtom,
  customPromptsAtom,
  customTemplateVariablesAtom
} from '@/stores'

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [llmConfig, setLlmConfig] = useAtom(llmConfigAtom)
  const [customPrompts, setCustomPrompts] = useAtom(customPromptsAtom)
  const [customVariables, setCustomVariables] = useAtom(customTemplateVariablesAtom)
  
  const isInitialized = useRef(false)

  // Load from session storage on mount only
  useEffect(() => {
    if (typeof window === 'undefined' || isInitialized.current) return
    
    try {
      const storedLlmConfig = sessionStorage.getItem('llmConfig')
      if (storedLlmConfig) {
        setLlmConfig(JSON.parse(storedLlmConfig))
      }

      const storedPrompts = sessionStorage.getItem('customPrompts')
      if (storedPrompts) {
        setCustomPrompts(JSON.parse(storedPrompts))
      }

      const storedVariables = sessionStorage.getItem('customTemplateVariables')
      if (storedVariables) {
        setCustomVariables(JSON.parse(storedVariables))
      }
      
      isInitialized.current = true
    } catch (error) {
      console.error('Error loading from session storage:', error)
    }
  }, [setLlmConfig, setCustomPrompts, setCustomVariables])

  // Save to session storage when atoms change (but only after initialization)
  useEffect(() => {
    if (!isInitialized.current || typeof window === 'undefined') return
    
    try {
      if (llmConfig) {
        sessionStorage.setItem('llmConfig', JSON.stringify(llmConfig))
      }
    } catch (error) {
      console.error('Error saving LLM config to session storage:', error)
    }
  }, [llmConfig])

  useEffect(() => {
    if (!isInitialized.current || typeof window === 'undefined') return
    
    try {
      sessionStorage.setItem('customPrompts', JSON.stringify(customPrompts))
    } catch (error) {
      console.error('Error saving prompts to session storage:', error)
    }
  }, [customPrompts])

  useEffect(() => {
    if (!isInitialized.current || typeof window === 'undefined') return
    
    try {
      sessionStorage.setItem('customTemplateVariables', JSON.stringify(customVariables))
    } catch (error) {
      console.error('Error saving variables to session storage:', error)
    }
  }, [customVariables])

  return <>{children}</>
}