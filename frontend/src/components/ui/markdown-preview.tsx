'use client'

import { useState } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Edit, Eye, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface MarkdownPreviewProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  isLoading?: boolean
  className?: string
  label?: string
  minHeight?: string
}

export function MarkdownPreview({
  value,
  onChange,
  placeholder = "Enter your content...",
  disabled = false,
  isLoading = false,
  className = "",
  label,
  minHeight = "120px"
}: MarkdownPreviewProps) {
  const [isEditing, setIsEditing] = useState(false)

  const handleEdit = () => {
    if (disabled) return
    setIsEditing(true)
  }

  const handleSave = () => {
    setIsEditing(false)
  }

  const handleCancel = () => {
    setIsEditing(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      handleCancel()
    }
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSave()
    }
  }

  return (
    <div className={cn("space-y-3", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">
            {label}
          </label>
          {!isEditing && !isLoading && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleEdit}
              disabled={disabled}
              className="h-8 px-2 text-xs"
            >
              <Edit className="h-3 w-3 mr-1" />
              Edit
            </Button>
          )}
        </div>
      )}

      {isLoading ? (
        <div 
          className="w-full border rounded-md bg-muted/50 flex items-center justify-center"
          style={{ minHeight }}
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Loading...</span>
          </div>
        </div>
      ) : isEditing ? (
        <div className="space-y-2">
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full p-3 border rounded-md resize-none focus:outline-none focus:ring-1 focus:ring-ring"
            style={{ minHeight }}
            disabled={disabled}
            onKeyDown={handleKeyDown}
            autoFocus
          />
          <div className="flex items-center justify-between">
            <div className="text-xs text-muted-foreground">
              Press Ctrl+Enter to save, Esc to cancel
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={handleCancel}
                className="h-8 px-3 text-xs"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={handleSave}
                className="h-8 px-3 text-xs"
              >
                <Eye className="h-3 w-3 mr-1" />
                Preview
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div 
          className="w-full border rounded-md p-3 bg-background cursor-pointer hover:bg-muted/25 transition-colors"
          style={{ minHeight }}
          onClick={handleEdit}
        >
          {value ? (
            <div className="prose prose-sm max-w-none dark:prose-invert">
              <ReactMarkdown 
                remarkPlugins={[remarkGfm]}
                components={{
                  // Customize heading styles to fit better in the container
                  h1: ({ children }) => <h1 className="text-lg font-semibold mb-2">{children}</h1>,
                  h2: ({ children }) => <h2 className="text-base font-semibold mb-2">{children}</h2>,
                  h3: ({ children }) => <h3 className="text-sm font-semibold mb-1">{children}</h3>,
                  p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                  ul: ({ children }) => <ul className="mb-2 pl-4">{children}</ul>,
                  ol: ({ children }) => <ol className="mb-2 pl-4">{children}</ol>,
                  li: ({ children }) => <li className="mb-1">{children}</li>,
                  blockquote: ({ children }) => (
                    <blockquote className="border-l-4 border-muted-foreground/25 pl-4 mb-2 italic">
                      {children}
                    </blockquote>
                  ),
                  code: ({ className, children, ...props }) => {
                    const isInline = !className
                    return isInline ? (
                      <code className="bg-muted px-1 py-0.5 rounded text-sm font-mono" {...props}>
                        {children}
                      </code>
                    ) : (
                      <code className={`${className} block bg-muted p-2 rounded text-sm font-mono overflow-x-auto`} {...props}>
                        {children}
                      </code>
                    )
                  }
                }}
              >
                {value}
              </ReactMarkdown>
            </div>
          ) : (
            <div className="text-muted-foreground text-sm">{placeholder}</div>
          )}
        </div>
      )}
    </div>
  )
}