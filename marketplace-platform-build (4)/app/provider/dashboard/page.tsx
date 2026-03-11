'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Briefcase, Star, Clock, CheckCircle2, XCircle, AlertCircle,
  TrendingUp, MessageSquare, Camera, FileText, Settings,
  MapPin, Phone, Loader2, ChevronRight, ToggleLeft, ToggleRight,
  Upload, Shield, User, CalendarDays, Ban,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import { AppProvider, useApp } from '@/lib/context'
import {
  getProviderByUserId, getBookingsByProvider,
  updateProvider, updateBooking, formatDate, formatTime,
  formatCurrency, addNotification, SERVICE_CATEGORIES,
} from '@/lib/store'
import type { Provider, Booking } from '@/lib/types'

const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  pending:     { label: 'Pending',     color: 'bg-yellow-100 text-yellow-800 border-yellow-200' },
  confirmed:   { label: 'Confirmed',   color: 'bg-blue-100 text-blue-800 border-blue-200' },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  completed:   { label: 'Completed',   color: 'bg-green-100 text-green-800 border-green-200' },
  cancelled:   { label: 'Cancelled',   color: 'bg-red-100 text-red-800 border-red-200' },
}

function JobCard({ booking, onAccept, onReject, onStart, onComplete, onChat }: {
  booking: Booking
  onAccept: (b: Booking) => void
  onReject: (b: Booking) => void
  onStart: (b: Booking) => void
  onComplete: (b: Booking) => void
  onChat: (b: Booking) => void
}) {
  const cfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending

  return (
    <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm">{booking.categoryName}</h3>
          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
            <User className="h-3 w-3" /> {booking.customerName}
          </p>
        </div>
        <Badge className={`text-[10px] border ${cfg.color}`}>{cfg.label}</Badge>
      </div>

      <div className="space-y-1.5 mb-3">
        <p className="text-xs text-muted-foreground flex items-start gap-1.5">
          <MapPin className="h-3 w-3 mt-0.5 shrink-0" />
          <span className="line-clamp-1">{booking.address}</span>
        </p>
        <p className="text-xs text-muted-foreground flex items-center gap-1.5">
          <CalendarDays className="h-3 w-3 shrink-0" />
          {formatDate(booking.scheduledAt)} at {formatTime(booking.scheduledAt)}
        </p>
        {booking.description && (
          <p className="text-xs text-muted-foreground flex items-start gap-1.5">
            <FileText className="h-3 w-3 mt-0.5 shrink-0" />
            <span className="line-clamp-2">{booking.description}</span>
          </p>
        )}
      </div>

      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-bold text-foreground">{formatCurrency(booking.finalPrice)}</span>
        {booking.distance && (
          <span className="text-xs text-muted-foreground">{booking.distance} km away</span>
        )}
      </div>

      <div className="flex gap-2 flex-wrap">
        {booking.status === 'pending' && (
          <>
            <Button size="sm" className="flex-1 text-xs bg-primary text-white hover:bg-primary/90" onClick={() => onAccept(booking)}>
              Accept
            </Button>
            <Button size="sm" variant="outline" className="flex-1 text-xs text-destructive border-destructive/30" onClick={() => onReject(booking)}>
              Decline
            </Button>
          </>
        )}
        {booking.status === 'confirmed' && (
          <>
            <Button size="sm" className="flex-1 text-xs bg-primary text-white hover:bg-primary/90" onClick={() => onStart(booking)}>
              Start Job
            </Button>
            <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => onChat(booking)}>
              <MessageSquare className="h-3 w-3" /> Chat
            </Button>
          </>
        )}
        {booking.status === 'in_progress' && (
          <>
            <Button size="sm" className="flex-1 text-xs bg-green-600 text-white hover:bg-green-700" onClick={() => onComplete(booking)}>
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Mark Complete
            </Button>
            <Button size="sm" variant="outline" className="text-xs gap-1" onClick={() => onChat(booking)}>
              <MessageSquare className="h-3 w-3" /> Chat
            </Button>
          </>
        )}
      </div>
    </div>
  )
}

function ProviderDashboardContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const [provider, setProvider] = useState<Provider | null>(null)
  const [bookings, setBookings] = useState<Booking[]>([])
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (!isLoading && user && user.role !== 'provider') { router.push('/dashboard'); return }
    if (user) {
      const p = getProviderByUserId(user.id)
      setProvider(p)
      if (p) {
        setBookings(getBookingsByProvider(p.id).sort((a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ))
      }
    }
  }, [user, isLoading, router])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
  if (!user || !provider) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 p-4">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <p className="text-muted-foreground text-center">Provider profile not found. Please complete your setup.</p>
      <Button asChild className="bg-primary text-white"><Link href="/provider/setup">Complete Setup</Link></Button>
    </div>
  )

  const toggleAvailability = async () => {
    setToggling(true)
    await new Promise(r => setTimeout(r, 400))
    const newStatus = !provider.isAvailable
    updateProvider(provider.id, { isAvailable: newStatus })
    setProvider(prev => prev ? { ...prev, isAvailable: newStatus } : prev)
    setToggling(false)
  }

  const handleAccept = (booking: Booking) => {
    updateBooking(booking.id, { status: 'confirmed' })
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'confirmed' } : b))
    addNotification({ userId: booking.customerId, title: 'Booking Accepted', body: `${provider.name} has accepted your booking for ${booking.categoryName}`, type: 'booking', bookingId: booking.id })
  }
  const handleReject = (booking: Booking) => {
    updateBooking(booking.id, { status: 'cancelled' })
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'cancelled' } : b))
    addNotification({ userId: booking.customerId, title: 'Booking Declined', body: `Unfortunately your booking for ${booking.categoryName} was declined. We will find another provider.`, type: 'booking', bookingId: booking.id })
  }
  const handleStart = (booking: Booking) => {
    updateBooking(booking.id, { status: 'in_progress' })
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'in_progress' } : b))
    addNotification({ userId: booking.customerId, title: 'Provider On The Way', body: `${provider.name} has started and is on their way to you`, type: 'booking', bookingId: booking.id })
  }
  const handleComplete = (booking: Booking) => {
    updateBooking(booking.id, { status: 'completed' })
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'completed' } : b))
    updateProvider(provider.id, { completedJobs: provider.completedJobs + 1 })
    addNotification({ userId: booking.customerId, title: 'Service Completed', body: `Your ${booking.categoryName} service is complete. Please rate your experience!`, type: 'booking', bookingId: booking.id })
  }
  const handleChat = (booking: Booking) => router.push(`/provider/chat?bookingId=${booking.id}&customerId=${booking.customerId}`)

  const pendingJobs = bookings.filter(b => b.status === 'pending')
  const activeJobs = bookings.filter(b => ['confirmed', 'in_progress'].includes(b.status))
  const completedJobs = bookings.filter(b => b.status === 'completed')
  const earnings = completedJobs.reduce((sum, b) => sum + b.finalPrice, 0)
  const initials = provider.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const verificationAlert = provider.status === 'pending_approval'
  const rejectedAlert = provider.status === 'rejected'

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">

        {/* Verification Alerts */}
        {verificationAlert && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-amber-900">Account Pending Verification</p>
              <p className="text-xs text-amber-700 mt-0.5">Your account is under review. You will be notified once approved. Upload documents to speed up the process.</p>
              <Button size="sm" className="mt-2 bg-amber-600 text-white hover:bg-amber-700 text-xs" asChild>
                <Link href="/provider/setup">Upload Documents</Link>
              </Button>
            </div>
          </div>
        )}
        {rejectedAlert && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-5 flex items-start gap-3">
            <Ban className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-semibold text-red-900">Account Rejected</p>
              <p className="text-xs text-red-700 mt-0.5">Reason: {provider.rejectionReason || 'Please contact support.'}</p>
              <Button size="sm" className="mt-2 bg-red-600 text-white hover:bg-red-700 text-xs" asChild>
                <Link href="/provider/setup">Re-submit Documents</Link>
              </Button>
            </div>
          </div>
        )}

        {/* Profile Card */}
        <div className="bg-secondary text-white rounded-2xl p-5 mb-5">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-white/20">
              <AvatarImage src={provider.avatar} />
              <AvatarFallback className="bg-primary text-white font-bold text-xl">{initials}</AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-extrabold text-lg">{provider.name}</h1>
                {provider.status === 'approved' && (
                  <CheckCircle2 className="h-4 w-4 text-blue-300 shrink-0" />
                )}
              </div>
              <p className="text-white/70 text-sm">{provider.category}</p>
              <div className="flex items-center gap-3 mt-1.5">
                {provider.rating > 0 && (
                  <div className="flex items-center gap-1">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-bold">{provider.rating}</span>
                    <span className="text-white/50 text-xs">({provider.reviewCount})</span>
                  </div>
                )}
                <span className="text-white/50 text-xs">{provider.completedJobs} jobs done</span>
              </div>
            </div>
            <div className="shrink-0">
              <button
                onClick={toggleAvailability}
                disabled={toggling || provider.status !== 'approved'}
                className="flex flex-col items-center gap-1"
              >
                {toggling ? (
                  <Loader2 className="h-6 w-6 animate-spin text-white/60" />
                ) : provider.isAvailable ? (
                  <ToggleRight className="h-7 w-7 text-green-400" />
                ) : (
                  <ToggleLeft className="h-7 w-7 text-white/40" />
                )}
                <span className="text-[10px] text-white/60">
                  {provider.isAvailable ? 'Online' : 'Offline'}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-5">
          {[
            { label: 'Total Jobs', value: bookings.length, color: 'text-foreground' },
            { label: 'Pending', value: pendingJobs.length, color: 'text-yellow-600' },
            { label: 'Completed', value: completedJobs.length, color: 'text-green-600' },
            { label: 'Earnings', value: '₹' + Math.round(earnings / 1000) + 'k', color: 'text-primary' },
          ].map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-border p-3 text-center">
              <div className={`text-lg font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { href: '/provider/setup', icon: Upload, label: 'Documents', color: 'bg-blue-50 text-blue-600' },
            { href: '/provider/chat', icon: MessageSquare, label: 'Messages', color: 'bg-green-50 text-green-600' },
            { href: '/profile', icon: Settings, label: 'Settings', color: 'bg-purple-50 text-purple-600' },
          ].map(item => {
            const Icon = item.icon
            return (
              <Link key={item.href} href={item.href} className="bg-white rounded-2xl border border-border p-4 flex flex-col items-center gap-2 hover:border-primary/40 hover:shadow-sm transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-medium text-foreground">{item.label}</span>
              </Link>
            )
          })}
        </div>

        {/* Jobs Tabs */}
        <Tabs defaultValue="pending">
          <TabsList className="grid grid-cols-3 mb-4">
            <TabsTrigger value="pending">
              New {pendingJobs.length > 0 && <Badge className="ml-1.5 h-4 px-1 text-[10px] bg-primary text-white">{pendingJobs.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="active">Active ({activeJobs.length})</TabsTrigger>
            <TabsTrigger value="history">History</TabsTrigger>
          </TabsList>

          <TabsContent value="pending">
            {pendingJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-border">
                <Briefcase className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No pending job requests</p>
                <p className="text-xs text-muted-foreground mt-1">New requests will appear here</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingJobs.map(b => (
                  <JobCard key={b.id} booking={b} onAccept={handleAccept} onReject={handleReject} onStart={handleStart} onComplete={handleComplete} onChat={handleChat} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="active">
            {activeJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-border">
                <Clock className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No active jobs</p>
              </div>
            ) : (
              <div className="space-y-3">
                {activeJobs.map(b => (
                  <JobCard key={b.id} booking={b} onAccept={handleAccept} onReject={handleReject} onStart={handleStart} onComplete={handleComplete} onChat={handleChat} />
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="history">
            {completedJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-border">
                <CheckCircle2 className="h-10 w-10 text-muted-foreground/20 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">No completed jobs yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {completedJobs.map(b => (
                  <div key={b.id} className="bg-white rounded-2xl border border-border p-4">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <p className="text-sm font-semibold">{b.categoryName}</p>
                        <p className="text-xs text-muted-foreground">{b.customerName} · {formatDate(b.scheduledAt)}</p>
                      </div>
                      <span className="text-sm font-bold text-green-600">{formatCurrency(b.finalPrice)}</span>
                    </div>
                    {b.rating && (
                      <div className="flex items-center gap-1 mt-1">
                        {[1,2,3,4,5].map(s => (
                          <Star key={s} className={`h-3 w-3 ${s <= b.rating! ? 'fill-yellow-400 text-yellow-400' : 'text-gray-200'}`} />
                        ))}
                        {b.review && <span className="text-xs text-muted-foreground ml-1 line-clamp-1">{b.review}</span>}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav />
    </div>
  )
}

export default function ProviderDashboardPage() {
  return <AppProvider><ProviderDashboardContent /></AppProvider>
}
