"use client"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import {
  Home, Search, MessageCircle, User, Bell, X,
  LogOut, Settings, ChevronRight, LayoutDashboard,
  CalendarCheck, ShieldCheck, Menu, Download
} from "lucide-react"
import { AppProvider, useApp } from "@/lib/context"

function AppShellInner({ children }: { children: React.ReactNode }): React.ReactElement {
  const { user, logout } = useApp()
  const [menuOpen, setMenuOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  const isAuthPage = pathname.startsWith("/auth")
  const isAdminPage = pathname.startsWith("/admin")

  function handleLogout() {
    logout()
    setMenuOpen(false)
    router.push("/")
  }

  const dashHref =
    user?.role === "provider" ? "/provider/dashboard" :
    user?.role === "admin" ? "/admin" : "/dashboard"

  if (isAdminPage) return <>{children}</>

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* ── Top Navbar ─────────────────────────────────── */}
      {!isAuthPage && (
        <header className="sticky top-0 z-40 bg-white border-b border-border shadow-sm">
          <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-white font-extrabold text-[10px] leading-none">P&S</span>
              </div>
              <div className="hidden sm:block">
                <p className="text-sm font-bold text-foreground leading-tight">Pathak &amp; Sons</p>
                <p className="text-[10px] text-muted-foreground leading-tight">Home Services</p>
              </div>
            </Link>

            {/* Desktop nav */}
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/services" className="text-sm text-muted-foreground hover:text-primary transition-colors">Services</Link>
              <Link href="/providers" className="text-sm text-muted-foreground hover:text-primary transition-colors">Providers</Link>
              <Link href="/map" className="text-sm text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                Map
              </Link>
              <Link href="/how-it-works" className="text-sm text-muted-foreground hover:text-primary transition-colors">How it Works</Link>
              <Link href="/download" className="flex items-center gap-1.5 bg-primary text-white text-sm font-semibold px-3 py-1.5 rounded-lg hover:bg-primary/90 transition-colors">
                <Download className="w-3.5 h-3.5" />
                Get App
              </Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-2">
              {user ? (
                <>
                  {/* Notification bell */}
                  <div className="relative">
                    <button
                      onClick={() => { setNotifOpen(!notifOpen); setMenuOpen(false) }}
                      className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-muted transition-colors relative"
                      aria-label="Notifications"
                    >
                      <Bell className="w-5 h-5 text-muted-foreground" />
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full border border-white" />
                    </button>
                    {notifOpen && (
                      <div className="absolute right-0 top-10 w-80 bg-white rounded-xl shadow-xl border border-border z-50 overflow-hidden">
                        <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                          <p className="font-semibold text-sm">Notifications</p>
                          <button onClick={() => setNotifOpen(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
                        </div>
                        {[
                          { title: "Booking Confirmed", msg: "Your electrician booking is confirmed for tomorrow 10 AM.", time: "2m ago", dot: "bg-green-500" },
                          { title: "New Message", msg: "Ramesh Kumar sent you a message.", time: "1h ago", dot: "bg-blue-500" },
                          { title: "Service Completed", msg: "Rate your recent plumbing service.", time: "1d ago", dot: "bg-primary" },
                        ].map((n, i) => (
                          <div key={i} className="flex gap-3 px-4 py-3 border-b border-border/50 last:border-0 hover:bg-muted/50 transition-colors cursor-pointer">
                            <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${n.dot}`} />
                            <div>
                              <p className="text-xs font-semibold text-foreground">{n.title}</p>
                              <p className="text-xs text-muted-foreground mt-0.5">{n.msg}</p>
                              <p className="text-[10px] text-muted-foreground/60 mt-1">{n.time}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Avatar / menu trigger */}
                  <button
                    onClick={() => { setMenuOpen(!menuOpen); setNotifOpen(false) }}
                    className="w-9 h-9 rounded-full bg-primary/15 hover:bg-primary/25 flex items-center justify-center transition-colors"
                    aria-label="Open menu"
                  >
                    <span className="text-primary font-bold text-sm">{user.name.charAt(0)}</span>
                  </button>
                </>
              ) : (
                <>
                  <Link href="/auth/login" className="hidden sm:inline-flex text-sm font-medium text-muted-foreground hover:text-primary px-3 py-1.5 transition-colors">
                    Login
                  </Link>
                  <Link href="/auth/register" className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors">
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </header>
      )}

      {/* ── Slide-out User Menu ─────────────────────────── */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="flex-1 bg-black/50" onClick={() => setMenuOpen(false)} />
          <div className="w-72 bg-white h-full shadow-2xl flex flex-col">
            <div className="p-4 bg-secondary flex items-center justify-between">
              <div>
                <p className="font-bold text-white text-sm">{user?.name}</p>
                <p className="text-xs text-white/60 mt-0.5">{user?.email}</p>
                <span className="inline-flex mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-primary/20 text-primary capitalize border border-primary/30">
                  {user?.role}
                </span>
              </div>
              <button onClick={() => setMenuOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 transition-colors">
                <X className="w-4 h-4 text-white" />
              </button>
            </div>

            <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
              {[
                { href: "/", label: "Home", icon: Home },
                { href: dashHref, label: "Dashboard", icon: LayoutDashboard },
                { href: "/services", label: "Browse Services", icon: Search },
                { href: "/bookings", label: "My Bookings", icon: CalendarCheck },
                { href: "/chat", label: "Messages", icon: MessageCircle },
              { href: "/profile", label: "My Profile", icon: User },
              { href: "/download", label: "Download App", icon: Download },
            ].map(item => {
                const Icon = item.icon
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted text-sm font-medium text-foreground transition-colors group"
                  >
                    <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                    {item.label}
                    <ChevronRight className="w-3 h-3 ml-auto text-muted-foreground/50" />
                  </Link>
                )
              })}
              {user?.role === "admin" && (
                <Link
                  href="/admin"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-lg bg-primary/5 hover:bg-primary/10 text-sm font-medium text-primary transition-colors"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Admin Panel
                  <ChevronRight className="w-3 h-3 ml-auto" />
                </Link>
              )}
            </nav>

            <div className="p-3 border-t border-border space-y-0.5">
              <Link href="/profile" onClick={() => setMenuOpen(false)} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-muted text-sm text-muted-foreground transition-colors">
                <Settings className="w-4 h-4" />
                Settings
              </Link>
              <button onClick={handleLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-red-50 text-sm text-destructive transition-colors">
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Page Content ───────────────────────────────── */}
      <main className={`flex-1 ${user && !isAuthPage ? "pb-16 md:pb-0" : ""}`}>
        {children}
      </main>

      {/* ── Mobile Bottom Nav ───────────────────────────── */}
      {user && !isAuthPage && (
        <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-border md:hidden">
          <div className="flex">
            {[
              { href: "/", label: "Home", icon: Home },
              { href: "/services", label: "Services", icon: Search },
              { href: dashHref, label: "Bookings", icon: CalendarCheck },
              { href: "/chat", label: "Chat", icon: MessageCircle },
              { href: "/download", label: "Get App", icon: Download },
            ].map(tab => {
              const Icon = tab.icon
              const active = pathname === tab.href || (tab.href !== "/" && pathname.startsWith(tab.href))
              const isDownload = tab.href === "/download"
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors ${
                    active ? "text-primary" : isDownload ? "text-primary/80" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {isDownload ? (
                    <div className="w-9 h-6 rounded-md bg-primary flex items-center justify-center">
                      <Icon className="w-3.5 h-3.5 text-white" />
                    </div>
                  ) : (
                    <Icon className="w-5 h-5" />
                  )}
                  <span className={`text-[10px] font-medium ${isDownload ? "text-primary font-bold" : ""}`}>
                    {tab.label}
                  </span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}

export default function AppShell({ children }: { children: React.ReactNode }) {
  return <AppProvider><AppShellInner>{children}</AppShellInner></AppProvider>
}
