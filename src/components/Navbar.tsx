import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { Button } from './ui/button'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from './ui/dropdown-menu'
import { Menu, BarChart3, LogOut } from 'lucide-react'
import { User } from '@/types'
import Link from 'next/link'

interface NavbarProps {
  user: User | null
  onRegister?: () => void
  onLogin: () => void
  onLogout: () => void
}

export default function Navbar({ user, onRegister, onLogin, onLogout }: NavbarProps) {
  const pathname = usePathname()
  return (
    <nav aria-label="Main navigation" className="sticky top-0 z-40 border-b bg-card/85 backdrop-blur-md">
      <div className="mx-auto flex min-h-[68px] max-w-6xl flex-wrap items-center justify-between gap-x-2 px-3 sm:px-8">
        <Link href="/" className="flex min-h-11 items-center gap-2 text-lg sm:text-xl font-bold tracking-tight">
          <Image src="/favicon.ico" alt="" width={32} height={32} unoptimized />
          URLShort
        </Link>

        <div className="flex items-center gap-1 sm:gap-3">
          {user ? (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" aria-label="Account menu" className="size-11 sm:hidden">
                    <Menu aria-hidden />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" sideOffset={8} className="w-48 rounded-xl p-1.5 shadow-lg">
                  <DropdownMenuItem asChild className="min-h-11 cursor-pointer rounded-lg">
                    <Link href="/dashboard" aria-current={pathname === '/dashboard' ? 'page' : undefined}>
                      <BarChart3 aria-hidden /> Dashboard
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onLogout} className="min-h-11 cursor-pointer rounded-lg">
                    <LogOut aria-hidden /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <Button asChild variant="ghost" className="hidden min-h-11 sm:inline-flex sm:px-4">
                <Link aria-current={pathname === "/dashboard" ? "page" : undefined} href="/dashboard">
                  <BarChart3 aria-hidden="true" className="hidden sm:block" />
                  Dashboard
                </Link>
              </Button>
              <span className="hidden max-w-32 truncate text-sm text-muted-foreground md:block" title={user.name}>{user.name}</span>
              <Button variant="outline" onClick={onLogout} className="hidden min-h-11 sm:inline-flex sm:px-3">
                <LogOut aria-hidden="true" className="hidden sm:block" />
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={onLogin} className="min-h-11 px-2 sm:px-4">Sign in</Button>
              <Button onClick={onRegister} className="hidden min-h-11 sm:inline-flex">Create an account</Button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}
