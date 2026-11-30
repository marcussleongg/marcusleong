'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import posthog from 'posthog-js'

type Theme = 'light' | 'dark'

const posthogConfigured = Boolean(
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN && process.env.NEXT_PUBLIC_POSTHOG_HOST
)

interface ThemeContextType {
  theme: Theme
  setTheme: (theme: Theme) => void
  toggleTheme: (input: 'button' | 'keyboard_shortcut') => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>('light')

  const toggleTheme = (input: 'button' | 'keyboard_shortcut') => {
    const nextTheme = theme === 'light' ? 'dark' : 'light'
    setTheme(nextTheme)

    if (posthogConfigured) {
      posthog.capture('theme_changed', { theme: nextTheme, input })
    }
  }

  // Get saved theme from localStorage or detect system preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as Theme
    if (savedTheme) {
      setTheme(savedTheme)
    } else {
      // Default to system preference on first visit
      const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      setTheme(systemPrefersDark ? 'dark' : 'light')
    }
  }, [])

  useEffect(() => {
    // Apply theme to document
    const root = document.documentElement
    const body = document.body
    
    // Set color-scheme for browser UI
    root.style.colorScheme = theme
    
    // Set data attribute for CSS targeting
    body.setAttribute('data-theme', theme)

    // Save to localStorage
    localStorage.setItem('theme', theme)
  }, [theme])

  // Add keyoard shortcut: Shift+L
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.shiftKey && event.key === 'L') {
        event.preventDefault()
        const nextTheme = theme === 'light' ? 'dark' : 'light'
        setTheme(nextTheme)

        if (posthogConfigured) {
          posthog.capture('theme_changed', { theme: nextTheme, input: 'keyboard_shortcut' })
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [theme])

  // Wrap all the children of when ThemeProvider is used with ThemeContext.Provider, providing theme
  return (
    <ThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}
