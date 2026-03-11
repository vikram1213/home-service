'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Search, CalendarDays, MessageSquare, User, Download } from 'lucide-react'
import { useApp } from '@/lib/context'

const customerLinks = [
  { href: '/',          icon: Home,          label: 'Home' },
  { href: '/services',  icon: Search,        label: 'Services' },
  { href: '/dashboard', icon: CalendarDays,  label: 'Bookings' },
  { href: '/chat',      icon: MessageSquare, label: 'Chat' },
  { href: '/download',  icon: Download,      label: 'Get App' },
]

const providerLinks = [
  { href: '/',                   icon: Home,          label: 'Home' },
  { href: '/provider/dashboard', icon: CalendarDays,  label: 'Jobs' },
  { href: '/provider/chat',      icon: MessageSquare, label: 'Chat' },
  { href: '/profile',            icon: User,          label: 'Profile' },
  { href: '/download',           icon: Download,      label: 'Get App' },
]

const guestLinks = [
  { href: '/',          icon: Home,          label: 'Home' },
  { href: '/services',  icon: Search,        label: 'Services' },
  { href: '/download',  icon: Download,      label: 'Get App' },
  { href: '/auth/login',icon: User,          label: 'Login' },
]

export default function BottomNav() {
  const pathname = usePathname()
  const { user } = useApp()

  const links = !user
    ? guestLinks
    : user.role === 'provider'
    ? providerLinks
    : customerLinks

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-white border-t border-border safe-bottom">
      <div className="flex items-center justify-around h-16 px-2">
        {links.map(link => {
          const Icon = link.icon
          const isActive = pathname === link.href
          const isDownload = link.href === '/download'
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex flex-col items-center justify-center gap-0.5 min-w-0 flex-1 py-2 transition-colors rounded-xl ${
                isActive ? 'text-primary' : isDownload ? 'text-primary/80' : 'text-muted-foreground'
              }`}
            >
              {isDownload ? (
                <div className="w-9 h-7 rounded-lg bg-primary flex items-center justify-center mb-0.5">
                  <Icon className="h-4 w-4 text-white stroke-[2.5px]" />
                </div>
              ) : (
                <Icon className={`h-5 w-5 ${isActive ? 'stroke-[2.5px]' : ''}`} />
              )}
              <span className={`text-[10px] font-medium truncate ${isDownload ? 'text-primary font-bold' : ''}`}>
                {link.label}
              </span>
              {isActive && !isDownload && (
                <div className="w-1 h-1 rounded-full bg-primary mt-0.5" />
              )}
            </Link>
          )
        })}
      </div>
    </nav>
  )
}
