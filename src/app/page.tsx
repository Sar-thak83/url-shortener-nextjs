'use client'

import { useState, useEffect } from 'react'
import URLShortener from '@/components/URLShortener'
import AuthForm from '@/components/AuthForm'
import Navbar from '@/components/Navbar'
import { User } from '@/types'

export default function Home() {
  const [user, setUser] = useState<User | null>(null)
  const [authMode, setAuthMode] = useState<'sign-in' | 'register' | null>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('token')
      const userData = localStorage.getItem('user')
      
      if (token && userData) {
        try {
          setUser(JSON.parse(userData))
        } catch {
          localStorage.removeItem('token')
          localStorage.removeItem('user')
        }
      }
    }
  }, [])

  const handleLogin = (userData: User, token: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(userData))
    }
    setUser(userData)
    setAuthMode(null)
  }

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    }
    setUser(null)
  }

  return (
    <div className="flex min-h-svh flex-col">
      <Navbar
        user={user}
        onLogin={() => setAuthMode('sign-in')}
        onLogout={handleLogout}
      />

      <main className="home-main mx-auto w-full max-w-[720px] flex-1 px-5 sm:px-8">
        <URLShortener user={user} />
        {!user && (
          <p className="mt-5 text-center text-sm text-muted-foreground">
            Want custom links and click analytics?{' '}
            <button
              type="button"
              onClick={() => setAuthMode('register')}
              className="cursor-pointer py-3 font-medium text-primary hover:underline"
            >
              Create an account
            </button>
          </p>
        )}
      </main>

      <footer className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="border-t py-5 text-sm text-muted-foreground">URLShort</div>
      </footer>

      {authMode && (
        <AuthForm
          startInRegistration={authMode === 'register'}
          onClose={() => setAuthMode(null)}
          onLogin={handleLogin}
        />
      )}
    </div>
  )
}
