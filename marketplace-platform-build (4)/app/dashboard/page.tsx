'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  CalendarDays, Clock, CheckCircle2, XCircle, AlertCircle,
  ChevronRight, Star, MessageSquare, Plus, MapPin, Phone,
  TrendingUp, ArrowRight, Loader2, Flag,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import StarRating from '@/components/StarRating'
import { AppProvider, useApp } from '@/lib/context'
import {
  getBookingsByCustomer, updateBooking, addReview,
  getProviderById, formatDate, formatTime, formatCurrency,
  SERVICE_CATEGORIES, addNotification,
} from '@/lib/store'
import type { Booking } from '@/lib/types'

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ComponentType<{ className?: string }> }> = {
  pending:     { label: 'Pending',     color: 'bg-yellow-100 text-yellow-800 border-yellow-200',  icon: Clock },
  confirmed:   { label: 'Confirmed',   color: 'bg-blue-100 text-blue-800 border-blue-200',        icon: CheckCircle2 },
  in_progress: { label: 'In Progress', color: 'bg-purple-100 text-purple-800 border-purple-200',  icon: TrendingUp },
  completed:   { label: 'Completed',   color: 'bg-green-100 text-green-800 border-green-200',     icon: CheckCircle2 },
  cancelled:   { label: 'Cancelled',   color: 'bg-red-100 text-red-800 border-red-200',           icon: XCircle },
}

function ReviewModal({
  booking, onClose, onSubmit,
}: {
  booking: Booking
  onClose: () => void
  onSubmit: (rating: number, comment: string) => void
}) {
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  return (
    <div className="fixed inset-0 bg-black/60 z-50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl w-full max-w-sm p-6 shadow-2xl" onClick={e => e.stopPropagation()}>
        <h3 className="font-bold text-lg mb-1">Rate Your Experience</h3>
        <p className="text-sm text-muted-foreground mb-5">How was your service from <span className="font-medium">{booking.providerName}</span>?</p>
        <div className="flex justify-center mb-5">
          <StarRating value={rating} onChange={setRating} size="lg" />
        </div>
        <textarea
          value={comment}
          onChange={e => setComment(e.target.value)}
          placeholder="Share your experience (optional)..."
          rows={3}
          className="w-full border border-border rounded-xl px-3 py-2.5 text-sm resize-none outline-none focus:ring-2 focus:ring-primary/30 mb-4"
        />
        <div className="flex gap-2">
          <Button variant="outline" className="flex-1" onClick={onClose}>Skip</Button>
          <Button className="flex-1 bg-primary text-white hover:bg-primary/90" onClick={() => onSubmit(rating, comment)}>
            Submit Review
          </Button>
        </div>
      </div>
    </div>
  )
}

function BookingCard({ booking, onCancel, onReview, onChat }: {
  booking: Booking
  onCancel: (b: Booking) => void
  onReview: (b: Booking) => void
  onChat: (b: Booking) => void
}) {
  const cfg = STATUS_CONFIG[booking.status] || STATUS_CONFIG.pending
  const Icon = cfg.icon
  const provider = booking.providerId ? getProviderById(booking.providerId) : null
  const category = SERVICE_CATEGORIES.find(c => c.id === booking.categoryId)

  return (
    <div className="bg-white rounded-2xl border border-border p-4 shadow-sm">
      <div className="flex items-start justify-between mb-3">
        <div>
          <h3 className="font-semibold text-sm">{booking.categoryName}</h3>
          <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
            <CalendarDays className="h-3 w-3" />
            {formatDate(booking.scheduledAt)} at {formatTime(booking.scheduledAt)}
          </p>
        </div>
        <Badge className={`text-[10px] border ${cfg.color} flex items-center gap-1`}>
          <Icon className="h-2.5 w-2.5" />
          {cfg.label}
        </Badge>
      </div>

      {/* Address */}
      <div className="flex items-start gap-1.5 mb-3">
        <MapPin className="h-3.5 w-3.5 text-muted-foreground mt-0.5 shrink-0" />
        <p className="text-xs text-muted-foreground line-clamp-1">{booking.address}</p>
      </div>

      {/* Provider */}
      {provider && (
        <div className="flex items-center gap-2.5 bg-muted/50 rounded-xl px-3 py-2 mb-3">
          <Avatar className="h-8 w-8">
            <AvatarImage src={provider.avatar} />
            <AvatarFallback className="bg-primary/10 text-primary text-xs font-bold">
              {provider.name.charAt(0)}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold truncate">{provider.name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="h-2.5 w-2.5 fill-yellow-400 text-yellow-400" />
              <span className="text-[10px] text-muted-foreground">{provider.rating}</span>
            </div>
          </div>
          {(booking.status === 'confirmed' || booking.status === 'in_progress') && (
            <Badge className="bg-green-100 text-green-700 text-[10px] border-green-200">
              {booking.estimatedArrival ? `~${booking.estimatedArrival}m` : 'On way'}
            </Badge>
          )}
        </div>
      )}

      {/* Price */}
      <div className="flex items-center justify-between mb-3">
        <div className="text-sm">
          <span className="font-bold">{formatCurrency(booking.finalPrice)}</span>
          {booking.demandMultiplier > 1 && (
            <span className="text-[10px] text-orange-600 ml-1">{booking.demandMultiplier}x surge</span>
          )}
        </div>
        {booking.rating && (
          <div className="flex items-center gap-1">
            <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
            <span className="text-xs font-medium">{booking.rating}/5</span>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 flex-wrap">
        {booking.status === 'pending' && (
          <Button
            variant="outline"
            size="sm"
            className="text-xs text-destructive border-destructive/30 hover:bg-destructive/5"
            onClick={() => onCancel(booking)}
          >
            Cancel
          </Button>
        )}
        {(booking.status === 'confirmed' || booking.status === 'in_progress') && booking.providerId && (
          <Button variant="outline" size="sm" className="text-xs gap-1" onClick={() => onChat(booking)}>
            <MessageSquare className="h-3 w-3" /> Chat
          </Button>
        )}
        {booking.status === 'completed' && !booking.rating && (
          <Button size="sm" className="text-xs bg-primary text-white hover:bg-primary/90 gap-1" onClick={() => onReview(booking)}>
            <Star className="h-3 w-3" /> Leave Review
          </Button>
        )}
        {booking.status === 'completed' && (
          <Button variant="outline" size="sm" className="text-xs gap-1" asChild>
            <Link href={`/report?bookingId=${booking.id}`}>
              <Flag className="h-3 w-3" /> Report
            </Link>
          </Button>
        )}
        <Button variant="ghost" size="sm" className="text-xs text-muted-foreground ml-auto" asChild>
          <Link href={`/providers/${booking.providerId}`}>View Provider</Link>
        </Button>
      </div>
    </div>
  )
}

function DashboardContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const [bookings, setBookings] = useState<Booking[]>([])
  const [reviewTarget, setReviewTarget] = useState<Booking | null>(null)

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (user) setBookings(getBookingsByCustomer(user.id).sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    ))
  }, [user, isLoading, router])

  if (isLoading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-6 w-6 animate-spin text-primary" />
    </div>
  )
  if (!user) return null

  const active = bookings.filter(b => ['pending', 'confirmed', 'in_progress'].includes(b.status))
  const past = bookings.filter(b => ['completed', 'cancelled'].includes(b.status))

  const handleCancel = (booking: Booking) => {
    updateBooking(booking.id, { status: 'cancelled' })
    setBookings(prev => prev.map(b => b.id === booking.id ? { ...b, status: 'cancelled' } : b))
  }

  const handleReview = (booking: Booking) => setReviewTarget(booking)

  const handleSubmitReview = (rating: number, comment: string) => {
    if (!reviewTarget || !user) return
    addReview({
      bookingId: reviewTarget.id,
      customerId: user.id,
      customerName: user.name,
      providerId: reviewTarget.providerId!,
      rating,
      comment,
    })
    setBookings(prev => prev.map(b => b.id === reviewTarget.id ? { ...b, rating } : b))
    setReviewTarget(null)
  }

  const handleChat = (booking: Booking) => {
    router.push(`/chat?bookingId=${booking.id}&providerId=${booking.providerId}`)
  }

  const stats = [
    { label: 'Total Bookings', value: bookings.length, color: 'text-foreground' },
    { label: 'Completed', value: bookings.filter(b => b.status === 'completed').length, color: 'text-green-600' },
    { label: 'Active', value: active.length, color: 'text-blue-600' },
    { label: 'Cancelled', value: bookings.filter(b => b.status === 'cancelled').length, color: 'text-red-500' },
  ]

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-3xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-extrabold">My Bookings</h1>
            <p className="text-sm text-muted-foreground mt-0.5">Welcome back, {user.name.split(' ')[0]}</p>
          </div>
          <Button size="sm" className="bg-primary text-white hover:bg-primary/90 gap-1" asChild>
            <Link href="/services"><Plus className="h-4 w-4" /> Book Service</Link>
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-3 mb-6">
          {stats.map(s => (
            <div key={s.label} className="bg-white rounded-2xl border border-border p-3 text-center">
              <div className={`text-xl font-extrabold ${s.color}`}>{s.value}</div>
              <div className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{s.label}</div>
            </div>
          ))}
        </div>

        {/* Bookings Tabs */}
        {bookings.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-border">
            <CalendarDays className="h-14 w-14 text-muted-foreground/20 mx-auto mb-4" />
            <h3 className="font-semibold text-foreground mb-1">No bookings yet</h3>
            <p className="text-sm text-muted-foreground mb-5">Book your first service and get started</p>
            <Button asChild className="bg-primary text-white hover:bg-primary/90">
              <Link href="/services">Browse Services <ArrowRight className="h-4 w-4 ml-1" /></Link>
            </Button>
          </div>
        ) : (
          <Tabs defaultValue="active">
            <TabsList className="grid grid-cols-2 mb-5">
              <TabsTrigger value="active">
                Active {active.length > 0 && <Badge className="ml-1.5 h-4 px-1 text-[10px] bg-primary text-white">{active.length}</Badge>}
              </TabsTrigger>
              <TabsTrigger value="past">History ({past.length})</TabsTrigger>
            </TabsList>

            <TabsContent value="active">
              {active.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-border">
                  <CheckCircle2 className="h-10 w-10 text-green-400 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No active bookings</p>
                  <Button size="sm" className="mt-4 bg-primary text-white" asChild>
                    <Link href="/services">Book a Service</Link>
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {active.map(b => (
                    <BookingCard key={b.id} booking={b} onCancel={handleCancel} onReview={handleReview} onChat={handleChat} />
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="past">
              {past.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-border">
                  <Clock className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No past bookings</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {past.map(b => (
                    <BookingCard key={b.id} booking={b} onCancel={handleCancel} onReview={handleReview} onChat={handleChat} />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}

        {/* Emergency */}
        <div className="mt-6 bg-red-50 border border-red-200 rounded-2xl p-4 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
            <Phone className="h-5 w-5 text-red-500" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-semibold text-red-900">Emergency Helpline</p>
            <p className="text-xs text-red-700">Available 24/7</p>
          </div>
          <Button size="sm" className="bg-red-500 text-white hover:bg-red-600 text-xs" asChild>
            <a href="tel:1800123456">Call</a>
          </Button>
        </div>
      </main>

      {reviewTarget && (
        <ReviewModal
          booking={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmit={handleSubmitReview}
        />
      )}

      <BottomNav />
    </div>
  )
}

export default function DashboardPage() {
  return <AppProvider><DashboardContent /></AppProvider>
}
