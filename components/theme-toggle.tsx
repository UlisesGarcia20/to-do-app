'use client'

import { useTheme } from 'next-themes'
import { Sun, Moon, Monitor } from 'lucide-react'
import { cn } from '@/lib/utils'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()

  const options = [
    { value: 'light', icon: Sun, label: 'Light theme' },
    { value: 'system', icon: Monitor, label: 'System theme' },
    { value: 'dark', icon: Moon, label: 'Dark theme' },
  ] as const

  return (
    <div
      className="flex items-center border border-border rounded-md p-0.5 bg-secondary"
      role="group"
      aria-label="Theme selection"
    >
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          onClick={() => setTheme(value)}
          aria-label={label}
          aria-pressed={theme === value}
          className={cn(
            'p-1.5 rounded transition-colors cursor-pointer',
            theme === value
              ? 'bg-background text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          <Icon size={13} />
        </button>
      ))}
    </div>
  )
}
