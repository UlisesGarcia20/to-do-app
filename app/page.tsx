'use client'

import { useState } from 'react'
import { TodoList } from '@/components/todo-list'
import { AIPanel } from '@/components/ai-panel'
import { ThemeToggle } from '@/components/theme-toggle'
import type { Task } from '@/lib/types'

const SAMPLE_TASKS: Task[] = [
  {
    id: '1',
    text: 'Review Q3 project proposal',
    completed: false,
    priority: 'high',
    createdAt: Date.now() - 3600000,
  },
  {
    id: '2',
    text: 'Schedule team sync meeting',
    completed: false,
    priority: 'medium',
    createdAt: Date.now() - 7200000,
  },
  {
    id: '3',
    text: 'Update documentation',
    completed: true,
    priority: 'low',
    createdAt: Date.now() - 86400000,
  },
]

export default function Page() {
  const [tasks, setTasks] = useState<Task[]>(SAMPLE_TASKS)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-xl mx-auto px-4 py-10 flex flex-col gap-8">
        {/* Header */}
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight text-balance">Tasks</h1>
            <p className="text-xs text-muted-foreground mt-0.5">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
          <ThemeToggle />
        </header>

        {/* AI Panel */}
        <section aria-label="AI task analysis">
          <AIPanel tasks={tasks} />
        </section>

        {/* Divider */}
        <div className="border-t border-border" />

        {/* Todo list */}
        <main>
          <TodoList tasks={tasks} onTasksChange={setTasks} />
        </main>

        {/* Footer */}
        <footer className="text-center text-xs text-muted-foreground/60 mt-4">
          Press <kbd className="font-mono bg-secondary px-1 py-0.5 rounded text-foreground/70">Enter</kbd> to add a task
        </footer>
      </div>
    </div>
  )
}
