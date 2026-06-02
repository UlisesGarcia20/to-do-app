'use client'

import { useState, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { Sparkles, RefreshCw, AlertCircle, ChevronDown, ChevronUp } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task } from '@/lib/types'

interface AIPanelProps {
  tasks: Task[]
}

function renderAnalysis(text: string) {
  const lines = text.split('\n')
  return lines.map((line, i) => {
    if (line.startsWith('## ')) {
      return (
        <h3 key={i} className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mt-4 mb-1.5 first:mt-0">
          {line.replace('## ', '')}
        </h3>
      )
    }
    if (line.startsWith('- ') || line.startsWith('* ')) {
      return (
        <li key={i} className="text-sm leading-relaxed ml-3 list-disc list-inside">
          {line.replace(/^[-*] /, '')}
        </li>
      )
    }
    if (line.trim() === '') return <br key={i} />
    return (
      <p key={i} className="text-sm leading-relaxed">
        {line}
      </p>
    )
  })
}

export function AIPanel({ tasks }: AIPanelProps) {
  const [isExpanded, setIsExpanded] = useState(false)
  const [hasAnalyzed, setHasAnalyzed] = useState(false)

  const { messages, sendMessage, status, error } = useChat({
    transport: new DefaultChatTransport({ api: '/api/analyze' }),
  })

  const analyze = useCallback(() => {
    if (tasks.length === 0) return
    setIsExpanded(true)
    setHasAnalyzed(true)
    sendMessage(
      { text: 'analyze' },
      {
        body: {
          tasks: tasks.map((t) => ({
            text: t.text,
            completed: t.completed,
            priority: t.priority,
          })),
        },
      }
    )
  }, [tasks, sendMessage])

  const isStreaming = status === 'streaming' || status === 'submitted'

  const lastAssistantMessage = [...messages]
    .reverse()
    .find((m) => m.role === 'assistant')

  const analysisText =
    lastAssistantMessage?.parts
      ?.filter((p): p is { type: 'text'; text: string } => p.type === 'text')
      .map((p) => p.text)
      .join('') ?? ''

  const activeTasks = tasks.filter((t) => !t.completed)
  const completedTasks = tasks.filter((t) => t.completed)
  const highPriorityCount = activeTasks.filter((t) => t.priority === 'high').length

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-ai-surface">
        <div className="flex items-center gap-2">
          <Sparkles size={14} className="text-ai-accent" />
          <span className="text-sm font-medium">AI Analysis</span>
          {isStreaming && (
            <span className="text-xs text-muted-foreground animate-pulse">thinking...</span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={analyze}
            disabled={tasks.length === 0 || isStreaming}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium transition-all cursor-pointer',
              'bg-ai-accent text-ai-accent-foreground hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed'
            )}
            aria-label="Analyze tasks with AI"
          >
            <RefreshCw
              size={11}
              className={cn(isStreaming && 'animate-spin')}
            />
            {hasAnalyzed ? 'Re-analyze' : 'Analyze'}
          </button>

          {hasAnalyzed && (
            <button
              onClick={() => setIsExpanded((v) => !v)}
              className="text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
              aria-label={isExpanded ? 'Collapse analysis' : 'Expand analysis'}
            >
              {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
          )}
        </div>
      </div>

      {/* Quick stats — always visible */}
      {tasks.length > 0 && (
        <div className="grid grid-cols-3 divide-x divide-border border-t border-border">
          <div className="px-3 py-2 text-center">
            <div className="text-lg font-semibold tabular-nums">{activeTasks.length}</div>
            <div className="text-xs text-muted-foreground">Active</div>
          </div>
          <div className="px-3 py-2 text-center">
            <div className="text-lg font-semibold tabular-nums">{completedTasks.length}</div>
            <div className="text-xs text-muted-foreground">Done</div>
          </div>
          <div className="px-3 py-2 text-center">
            <div
              className={cn(
                'text-lg font-semibold tabular-nums',
                highPriorityCount > 0 && 'text-destructive'
              )}
            >
              {highPriorityCount}
            </div>
            <div className="text-xs text-muted-foreground">Urgent</div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {tasks.length === 0 && (
        <div className="px-4 py-6 text-center text-sm text-muted-foreground border-t border-border">
          Add tasks to enable AI analysis.
        </div>
      )}

      {/* Analysis result */}
      {isExpanded && (
        <div className="border-t border-border px-4 py-4 bg-ai-surface/50">
          {error && (
            <div className="flex items-start gap-2 text-destructive text-sm">
              <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
              <span>Analysis failed. Check your connection and try again.</span>
            </div>
          )}

          {isStreaming && !analysisText && (
            <div className="flex flex-col gap-2">
              {[60, 80, 55, 70].map((w, i) => (
                <div
                  key={i}
                  className="h-3 rounded bg-muted animate-pulse"
                  style={{ width: `${w}%` }}
                />
              ))}
            </div>
          )}

          {analysisText && (
            <div className="prose-sm text-foreground space-y-0.5">
              {renderAnalysis(analysisText)}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
