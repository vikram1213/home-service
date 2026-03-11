'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, MapPin, Calendar, Clock, FileText,
  Loader2, CheckCircle, AlertCircle, TrendingUp, User,
  ChevronRight, Zap, Download,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import { AppProvider, useApp } from '@/lib/context'
import {
  SERVICE_CATEGORIES, getProviderById, getNearbyProviders,
  getDemandMultiplier, formatCurrency, createBooking,
  addNotification, getApprovedProviders,
} from '@/lib/store'
import type { Provider } from '@/lib/types'

type Step = 1 | 2 | 3

function BookingContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const params = useSearchParams()

  const categoryId = params.get('categoryId') || ''
  const providerId = params.get('providerId') || ''

  const [step, setStep] = useState<Step>(1)
  const [selectedProvider, setSelectedProvider] = useState<Provider | null>(null)
  const [nearbyProviders, setNearbyProviders] = useState<Provider[]>([])
  const [address, setAddress] = useState('')
  const [scheduledDate, setScheduledDate] = useState('')
  const [scheduledTime, setScheduledTime] = useState('')
  const [description, setDescription] = useState('')
  const [loading, setLoading] = useState(false)
  const [bookingId, setBookingId] = useState('')
  const [error, setError] = useState('')

  const category = SERVICE_CATEGORIES.find(c => c.id === categoryId)
  const multiplier = getDemandMultiplier(categoryId)
  const isDemandHigh = multiplier > 1.1
  const basePrice = category?.basePrice || 0
  const finalPrice = Math.round(basePrice * multiplier)

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    // Pre-select provider if passed
    if (providerId) {
      const p = getProviderById(providerId)
      if (p) setSelectedProvider(p)
    }
    // Load nearby providers
    const providers = getApprovedProviders().filter(p => p.categoryId === categoryId)
    setNearbyProviders(providers)
  }, [user, isLoading, providerId, categoryId, router])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>

  // Providers cannot book services — they can only provide them
  if (user && user.role === 'provider') {
    return (
      <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
        <Navbar />
        <main className="max-w-lg mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-2xl border border-border p-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-8 w-8 text-amber-600" />
            </div>
            <h2 className="text-xl font-extrabold mb-2">Not Available for Providers</h2>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Providers cannot book services using their own provider account. Only customers can book services on this platform.
            </p>
            <div className="flex flex-col gap-2">
              <Button className="w-full bg-primary text-white hover:bg-primary/90" asChild>
                <Link href="/provider/dashboard">Go to Your Dashboard</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </main>
        <BottomNav />
      </div>
    )
  }

  if (!user || !category) return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <p className="text-muted-foreground">Service not found</p>
      <Button asChild><Link href="/services">Browse Services</Link></Button>
    </div>
  )

  const handleSubmit = async () => {
    if (!address) { setError('Please enter your service address'); return }
    if (!scheduledDate) { setError('Please select a date'); return }
    if (!scheduledTime) { setError('Please select a time'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 1000))
      const scheduledAt = new Date(`${scheduledDate}T${scheduledTime}`).toISOString()
      // Find best provider if none selected
      let provider = selectedProvider
      if (!provider) {
        const available = nearbyProviders.filter(p => p.isAvailable)
        provider = available.sort((a, b) => {
          const scoreA = a.rating * 0.5 + (1 / (a.responseTime + 1)) * 30
          const scoreB = b.rating * 0.5 + (1 / (b.responseTime + 1)) * 30
          return scoreB - scoreA
        })[0] || null
      }
      const booking = createBooking({
        customerId: user.id,
        customerName: user.name,
        customerPhone: user.phone || '',
        providerId: provider?.id,
        providerName: provider?.name,
        categoryId,
        categoryName: category.name,
        description,
        scheduledAt,
        address,
        coordinates: { lat: 28.6139, lng: 77.2090 },
        status: provider ? 'confirmed' : 'pending',
        basePrice,
        demandMultiplier: multiplier,
        finalPrice,
        estimatedArrival: provider ? Math.round(provider.responseTime + 10) : undefined,
        distance: provider ? 2.5 : undefined,
      })
      // Notify provider
      if (provider) {
        addNotification({
          userId: provider.userId,
          title: 'New Booking Request',
          body: `${user.name} has booked your ${category.name} service`,
          type: 'booking',
          bookingId: booking.id,
        })
      }
      setBookingId(booking.id)
      setStep(3)
    } catch (e) {
      setError('Booking failed. Please try again.')
    } finally { setLoading(false) }
  }

  const minDate = new Date().toISOString().split('T')[0]

  const downloadReceipt = () => {
    const receiptHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Booking Receipt - Pathak & Sons</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #fff; color: #1a1a1a; padding: 40px; max-width: 600px; margin: 0 auto; }
    .header { text-align: center; border-bottom: 3px solid #ea6c22; padding-bottom: 20px; margin-bottom: 24px; }
    .logo { font-size: 28px; font-weight: 900; color: #ea6c22; }
    .subtitle { font-size: 13px; color: #666; margin-top: 4px; }
    .receipt-title { font-size: 18px; font-weight: 700; text-align: center; margin-bottom: 20px; color: #333; }
    .badge { display: inline-block; background: #dcfce7; color: #16a34a; font-size: 11px; font-weight: 700; padding: 4px 12px; border-radius: 20px; text-align: center; margin: 0 auto 20px; display: block; width: fit-content; margin: 0 auto 20px; }
    .section { background: #f9f9f9; border-radius: 12px; padding: 16px 20px; margin-bottom: 16px; border: 1px solid #eee; }
    .section-title { font-size: 11px; font-weight: 700; color: #ea6c22; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 12px; }
    .row { display: flex; justify-content: space-between; align-items: center; padding: 5px 0; border-bottom: 1px solid #eee; }
    .row:last-child { border-bottom: none; }
    .label { font-size: 13px; color: #666; }
    .value { font-size: 13px; font-weight: 600; color: #1a1a1a; text-align: right; max-width: 55%; }
    .total-row { background: #fff7f0; border: 2px solid #ea6c22; border-radius: 8px; padding: 12px 16px; display: flex; justify-content: space-between; margin-top: 4px; }
    .total-label { font-size: 15px; font-weight: 700; }
    .total-value { font-size: 20px; font-weight: 900; color: #ea6c22; }
    .booking-id { text-align: center; font-size: 11px; color: #999; font-family: monospace; margin-top: 16px; }
    .footer { text-align: center; margin-top: 24px; padding-top: 16px; border-top: 1px dashed #ddd; font-size: 11px; color: #999; }
    @media print { body { padding: 20px; } .no-print { display: none; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Pathak &amp; Sons</div>
    <div class="subtitle">Trusted Home Services</div>
  </div>
  <div class="receipt-title">Booking Receipt</div>
  <div class="badge">Booking Confirmed</div>

  <div class="section" style="margin-top:16px">
    <div class="section-title">Service Details</div>
    <div class="row"><span class="label">Service</span><span class="value">${category.name}</span></div>
    <div class="row"><span class="label">Date</span><span class="value">${scheduledDate}</span></div>
    <div class="row"><span class="label">Time</span><span class="value">${scheduledTime}</span></div>
    <div class="row"><span class="label">Address</span><span class="value">${address}</span></div>
    ${description ? `<div class="row"><span class="label">Note</span><span class="value">${description}</span></div>` : ''}
  </div>

  ${selectedProvider ? `
  <div class="section">
    <div class="section-title">Provider Details</div>
    <div class="row"><span class="label">Provider</span><span class="value">${selectedProvider.name}</span></div>
    <div class="row"><span class="label">Category</span><span class="value">${selectedProvider.category}</span></div>
    <div class="row"><span class="label">Rating</span><span class="value">${selectedProvider.rating} / 5</span></div>
  </div>` : ''}

  <div class="section">
    <div class="section-title">Payment</div>
    <div class="row"><span class="label">Base Price</span><span class="value">₹${basePrice}</span></div>
    ${multiplier > 1 ? `<div class="row"><span class="label">Demand Surcharge (${multiplier}x)</span><span class="value">₹${Math.round(finalPrice - basePrice)}</span></div>` : ''}
    <div class="total-row"><span class="total-label">Total Amount</span><span class="total-value">₹${finalPrice}</span></div>
  </div>

  <div class="booking-id">Booking ID: ${bookingId}</div>
  <div class="footer">
    Thank you for choosing Pathak &amp; Sons!<br/>
    For support, contact us at support@pathaksons.com<br/>
    This is a computer-generated receipt and does not require a signature.
  </div>
</body>
</html>`

    const win = window.open('', '_blank', 'width=700,height=900')
    if (win) {
      win.document.write(receiptHTML)
      win.document.close()
      win.focus()
      setTimeout(() => win.print(), 500)
    }
  }

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">
        {/* Back */}
        <Link href={`/services/${categoryId}`} className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to {category.name}
        </Link>

        {/* Step 3 – Success */}
        {step === 3 ? (
          <div className="bg-white rounded-2xl border border-border p-8 text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h2 className="text-xl font-extrabold mb-2">Booking Confirmed!</h2>
            <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
              Your {category.name} service has been booked successfully.
              {selectedProvider
                ? ` ${selectedProvider.name} will arrive at the scheduled time.`
                : ' We are finding the best provider near you.'}
            </p>
            <div className="bg-muted rounded-xl p-4 mb-6 text-left space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Service</span>
                <span className="font-medium">{category.name}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Date & Time</span>
                <span className="font-medium">{scheduledDate} {scheduledTime}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Amount</span>
                <span className="font-bold text-primary">{formatCurrency(finalPrice)}</span>
              </div>
              {selectedProvider && (
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Provider</span>
                  <span className="font-medium">{selectedProvider.name}</span>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Button
                className="w-full bg-primary text-white hover:bg-primary/90 gap-2"
                onClick={downloadReceipt}
              >
                <Download className="h-4 w-4" />
                Download Receipt (PDF)
              </Button>
              <Button className="w-full bg-secondary text-white hover:bg-secondary/90" asChild>
                <Link href="/dashboard">View My Bookings</Link>
              </Button>
              <Button variant="outline" className="w-full" asChild>
                <Link href="/services">Book Another Service</Link>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Progress */}
            <div className="flex items-center gap-2 mb-6">
              {[1, 2].map((s) => (
                <div key={s} className="flex items-center gap-2 flex-1">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    step >= s ? 'bg-primary text-white' : 'bg-muted text-muted-foreground'
                  }`}>{s}</div>
                  {s < 2 && <div className={`flex-1 h-0.5 ${step > s ? 'bg-primary' : 'bg-muted'}`} />}
                </div>
              ))}
            </div>

            {/* Price Summary */}
            <div className="bg-secondary text-white rounded-2xl p-4 mb-5">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-extrabold text-lg">{category.name}</h2>
                  <p className="text-white/60 text-xs">{category.description}</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-extrabold text-primary">{formatCurrency(finalPrice)}</div>
                  <div className="text-xs text-white/60">per {category.unit}</div>
                  {isDemandHigh && (
                    <Badge className="mt-1 bg-orange-500/20 text-orange-300 border-orange-400/30 gap-1 text-[10px]">
                      <TrendingUp className="h-2.5 w-2.5" /> {multiplier}x surge
                    </Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Step 1 – Details */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
                  <h3 className="font-semibold">Service Details</h3>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 text-muted-foreground" /> Service Address
                    </Label>
                    <Input
                      placeholder="Enter full address"
                      className="text-sm"
                      value={address}
                      onChange={e => setAddress(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-muted-foreground" /> Date
                      </Label>
                      <Input
                        type="date"
                        min={minDate}
                        className="text-sm"
                        value={scheduledDate}
                        onChange={e => setScheduledDate(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-medium flex items-center gap-1.5">
                        <Clock className="h-3.5 w-3.5 text-muted-foreground" /> Time
                      </Label>
                      <Input
                        type="time"
                        className="text-sm"
                        value={scheduledTime}
                        onChange={e => setScheduledTime(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-medium flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 text-muted-foreground" /> Description (Optional)
                    </Label>
                    <textarea
                      placeholder="Describe the issue or special requirements..."
                      rows={3}
                      className="w-full border border-border rounded-xl px-3 py-2.5 text-sm resize-none outline-none focus:ring-2 focus:ring-primary/30"
                      value={description}
                      onChange={e => setDescription(e.target.value)}
                    />
                  </div>
                </div>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-xs rounded-xl p-3 border border-destructive/20 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                  </div>
                )}

                <Button
                  className="w-full bg-primary text-white hover:bg-primary/90"
                  onClick={() => {
                    if (!address) { setError('Please enter your service address'); return }
                    if (!scheduledDate) { setError('Please select a date'); return }
                    if (!scheduledTime) { setError('Please select a time'); return }
                    setError('')
                    setStep(2)
                  }}
                >
                  Continue <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              </div>
            )}

            {/* Step 2 – Provider & Confirm */}
            {step === 2 && (
              <div className="space-y-4">
                {/* Provider Selection */}
                <div className="bg-white rounded-2xl border border-border p-5">
                  <h3 className="font-semibold mb-3">Choose Provider</h3>

                  {/* Auto Match */}
                  <button
                    onClick={() => setSelectedProvider(null)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all mb-3 ${
                      !selectedProvider ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Zap className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold">Auto Match (Recommended)</p>
                      <p className="text-xs text-muted-foreground">Best available provider near you</p>
                    </div>
                    {!selectedProvider && <CheckCircle className="h-4 w-4 text-primary shrink-0" />}
                  </button>

                  {/* Specific Providers */}
                  <div className="space-y-2">
                    {nearbyProviders.slice(0, 4).map(p => (
                      <button
                        key={p.id}
                        onClick={() => setSelectedProvider(p)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border transition-all ${
                          selectedProvider?.id === p.id ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/40'
                        }`}
                      >
                        <Avatar className="h-10 w-10 shrink-0">
                          <AvatarImage src={p.avatar} />
                          <AvatarFallback className="bg-primary/10 text-primary text-sm font-bold">
                            {p.name.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0 text-left">
                          <p className="text-sm font-semibold truncate">{p.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <div className="flex items-center gap-0.5">
                              <span className="text-yellow-400 text-xs">★</span>
                              <span className="text-xs">{p.rating}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">~{p.responseTime}m response</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          {p.isAvailable
                            ? <Badge className="bg-green-100 text-green-700 text-[10px]">Available</Badge>
                            : <Badge variant="secondary" className="text-[10px]">Busy</Badge>
                          }
                          {selectedProvider?.id === p.id && <CheckCircle className="h-4 w-4 text-primary mt-1 ml-auto" />}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Order Summary */}
                <div className="bg-white rounded-2xl border border-border p-5">
                  <h3 className="font-semibold mb-3">Order Summary</h3>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Service</span>
                      <span className="font-medium">{category.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-medium">{scheduledDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time</span>
                      <span className="font-medium">{scheduledTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Address</span>
                      <span className="font-medium text-right max-w-40 truncate">{address}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Provider</span>
                      <span className="font-medium">{selectedProvider?.name || 'Auto Match'}</span>
                    </div>
                    <div className="border-t border-border pt-2 flex justify-between">
                      <span className="font-semibold">Total Amount</span>
                      <span className="font-extrabold text-primary">{formatCurrency(finalPrice)}</span>
                    </div>
                    {multiplier > 1 && (
                      <p className="text-[10px] text-orange-600">Includes {multiplier}x demand surcharge</p>
                    )}
                  </div>
                </div>

                {error && (
                  <div className="bg-destructive/10 text-destructive text-xs rounded-xl p-3 border border-destructive/20 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                  </div>
                )}

                <div className="flex gap-2">
                  <Button variant="outline" className="flex-1" onClick={() => setStep(1)}>
                    <ArrowLeft className="h-4 w-4 mr-1" /> Back
                  </Button>
                  <Button
                    className="flex-1 bg-primary text-white hover:bg-primary/90"
                    onClick={handleSubmit}
                    disabled={loading}
                  >
                    {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Confirm Booking
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
      <BottomNav />
    </div>
  )
}

export default function BookingNewPage() {
  return <AppProvider><BookingContent /></AppProvider>
}
