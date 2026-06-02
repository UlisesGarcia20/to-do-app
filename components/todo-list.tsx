'use client'

import { useState, useRef, useEffect } from 'react'
import { Check, Trash2, Plus, Flag } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Task, Priority } from '@/lib/types'

interface TodoListProps {
  tasks: Task[]
  onTasksChange: (tasks: Task[]) => void
}

const PRIORITY_COLORS: Record<Priority, string> = {
  low: 'text-muted-foreground',
  medium: 'text-amber-500 dark:text-amber-400',
  high: 'text-destructive',
}

const PRIORITY_BG: Record<Priority, string> = {
  low: '',
  medium: 'bg-amber-50 dark:bg-amber-950/30',
  high: 'bg-red-50 dark:bg-red-950/30',
}

const PRIORITY_DOT: Record<Priority, string> = {
  low: 'bg-muted-foreground/40',
  medium: 'bg-amber-400',
  high: 'bg-destructive',
}

export function TodoList({ tasks, onTasksChange }: TodoListProps) {
  const [input, setInput] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [filter, setFilter] = useState<'all' | 'active' | 'done'>('all')
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  function addTask() {
    const trimmed = input.trim()
    if (!trimmed) return
    const newTask: Task = {
      id: crypto.randomUUID(),
      text: trimmed,
      completed: false,
      priority,
      createdAt: Date.now(),
    }
    onTasksChange([newTask, ...tasks])
    setInput('')
  }

  function toggleTask(id: string) {
    onTasksChange(
      tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    )
  }

  function deleteTask(id: string) {
    onTasksChange(tasks.filter((t) => t.id !== id))
  }

  function clearCompleted() {
    onTasksChange(tasks.filter((t) => !t.completed))
  }

  const filtered = tasks.filter((t) => {
    if (filter === 'active') return !t.completed
    if (filter === 'done') return t.completed
    return true
  })

  const completedCount = tasks.filter((t) => t.completed).length
  const activeCount = tasks.filter((t) => !t.completed).length

  return (
    <div className="flex flex-col gap-6">
      {/* Add task input */}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && addTask()}
            placeholder="Add a task..."
            className="flex-1 bg-transparent border border-border rounded-md px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring transition-colors"
            aria-label="New task text"
          />
          <button
            onClick={addTask}
            disabled={!input.trim()}
            className="flex items-center gap-1.5 px-3 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 disabled:opacity-40 transition-opacity cursor-pointer disabled:cursor-not-allowed"
            aria-label="Add task"
          >
            <Plus size={15} />
            <span>Add</span>
          </button>
        </div>

        {/* Priority selector */}
        <div className="flex items-center gap-1.5" role="group" aria-label="Task priority">
          <Flag size={12} className="text-muted-foreground" />
          <span className="text-xs text-muted-foreground">Priority:</span>
          {(['low', 'medium', 'high'] as Priority[]).map((p) => (
            <button
              key={p}
              onClick={() => setPriority(p)}
              className={cn(
                'flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium capitalize transition-colors cursor-pointer',
                priority === p
                  ? 'bg-secondary text-secondary-foreground'
                  : 'text-muted-foreground hover:text-foreground'
              )}
              aria-pressed={priority === p}
            >
              <span className={cn('size-1.5 rounded-full', PRIORITY_DOT[p])} />
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      {tasks.length > 0 && (
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex gap-3">
            {(['all', 'active', 'done'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  'capitalize transition-colors cursor-pointer',
                  filter === f ? 'text-foreground font-medium' : 'hover:text-foreground'
                )}
              >
                {f === 'all'
                  ? `All (${tasks.length})`
                  : f === 'active'
                  ? `Active (${activeCount})`
                  : `Done (${completedCount})`}
              </button>
            ))}
          </div>
          {completedCount > 0 && (
            <button
              onClick={clearCompleted}
              className="hover:text-destructive transition-colors cursor-pointer"
            >
              Clear done
            </button>
          )}
        </div>
      )}

      {/* Task list */}
      <ul className="flex flex-col gap-1" role="list" aria-label="Tasks">
        {filtered.length === 0 && (
          <li className="py-10 text-center text-sm text-muted-foreground">
            {filter === 'done' ? 'No completed tasks yet.' : 'No tasks yet. Add one above.'}
          </li>
        )}

        {filtered.map((task) => (
          <li
            key={task.id}
            className={cn(
              'group flex items-center gap-3 px-3 py-2.5 rounded-md transition-colors',
              task.completed ? 'opacity-50' : PRIORITY_BG[task.priority]
            )}
          >
            {/* Checkbox */}
            <button
              onClick={() => toggleTask(task.id)}
              aria-checked={task.completed}
              role="checkbox"
              aria-label={`Mark "${task.text}" as ${task.completed ? 'incomplete' : 'complete'}`}
              className={cn(
                'flex-shrink-0 size-4 rounded border transition-colors cursor-pointer flex items-center justify-center',
                task.completed
                  ? 'bg-primary border-primary text-primary-foreground'
                  : 'border-border hover:border-primary'
              )}
            >
              {task.completed && <Check size={10} strokeWidth={3} />}
            </button>

            {/* Text */}
            <span
              className={cn(
                'flex-1 text-sm leading-relaxed',
                task.completed && 'line-through'
              )}
            >
              {task.text}
            </span>

            {/* Priority dot */}
            {!task.completed && (
              <span
                className={cn('size-1.5 rounded-full flex-shrink-0', PRIORITY_DOT[task.priority])}
                aria-label={`${task.priority} priority`}
              />
            )}

            {/* Delete */}
            <button
              onClick={() => deleteTask(task.id)}
              aria-label={`Delete task: ${task.text}`}
              className="flex-shrink-0 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all cursor-pointer"
            >
              <Trash2 size={13} />
            </button>
          </li>
        ))}
      </ul>

      {/* Progress bar */}
      {tasks.length > 0 && (
        <div className="space-y-1">
          <div className="h-0.5 w-full bg-border rounded-full overflow-hidden">
            <div
              className="h-full bg-primary transition-all duration-500 rounded-full"
              style={{ width: `${(completedCount / tasks.length) * 100}%` }}
              role="progressbar"
              aria-valuenow={completedCount}
              aria-valuemin={0}
              aria-valuemax={tasks.length}
              aria-label="Task completion progress"
            />
          </div>
          <p className="text-xs text-muted-foreground text-right">
            {completedCount}/{tasks.length} complete
          </p>
        </div>
      )}
    </div>
  )
}
