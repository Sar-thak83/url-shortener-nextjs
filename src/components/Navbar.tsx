import { Button } from './ui/button'
import { BarChart3, Link as LinkIcon, LogOut } from 'lucide-react'
import { User } from '@/types'
import Link from 'next/link'

interface NavbarProps {
  user: User | null
  onLogin: () => void
  onLogout: () => void
}

export default function Navbar({ user, onLogin, onLogout }: NavbarProps) {
  return (
    <nav aria-label="Main navigation" className="border-b bg-card">
      <div className="mx-auto flex min-h-[68px] max-w-6xl flex-wrap items-center justify-between gap-x-2 px-3 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
            <LinkIcon aria-hidden="true" className="size-4" />
          </span>
          URLShort
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          {user ? (
            <>
              <Button asChild variant="ghost" className="min-h-11 px-1.5 sm:px-4">
                <Link href="/dashboard">
                  <BarChart3 aria-hidden="true" className="hidden sm:block" />
                  Dashboard
                </Link>
              </Button>
              <span className="hidden max-w-32 truncate text-sm text-muted-foreground md:block" title={user.name}>{user.name}</span>
              <Button variant="outline" onClick={onLogout} className="min-h-11 px-2 sm:px-3">
                <LogOut aria-hidden="true" className="hidden sm:block" />
                Logout
              </Button>
            </>
          ) : (
            <Button variant="outline" onClick={onLogin} className="min-h-11 px-4">
              Sign in
            </Button>
          )}
        </div>
      </div>
    </nav>
  )
}
