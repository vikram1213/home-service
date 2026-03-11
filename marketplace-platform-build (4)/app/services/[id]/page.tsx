'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Star, MapPin, Clock, CheckCircle,
  TrendingUp, Users, Zap, Search, Filter,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import ProviderCard from '@/components/ProviderCard'
import { AppProvider, useApp } from '@/lib/context'
import {
  SERVICE_CATEGORIES, getApprovedProviders,
  getDemandMultiplier, formatCurrency,
} from '@/lib/store'
import type { Provider } from '@/lib/types'

function ServiceDetailContent() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useApp()
  const [providers, setProviders] = useState<Provider[]>([])
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<'rating' | 'distance' | 'price'>('rating')

  const category = SERVICE_CATEGORIES.find(c => c.id === id)
  const multiplier = getDemandMultiplier(id || '')
  const isDemandHigh = multiplier > 1.1

  useEffect(() => {
    const all = getApprovedProviders().filter(p => p.categoryId === id)
    setProviders(all)
  }, [id])

  if (!category) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Service not found</p>
        <Button asChild variant="outline"><Link href="/services">Back to Services</Link></Button>
      </div>
    )
  }

  const displayPrice = Math.round(category.basePrice * multiplier)

  const filteredProviders = providers
    .filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'rating') return b.rating - a.rating
      if (sortBy === 'price') return a.priceMultiplier - b.priceMultiplier
      return a.responseTime - b.responseTime
    })

  const handleBook = (provider: Provider) => {
    if (!user) { router.push('/auth/login'); return }
    router.push(`/booking/new?categoryId=${id}&providerId=${provider.id}`)
  }

  const handleBookAny = () => {
    if (!user) { router.push('/auth/login'); return }
    router.push(`/booking/new?categoryId=${id}`)
  }

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main>
        {/* Hero */}
        <div className="bg-secondary text-white py-8 px-4">
          <div className="max-w-4xl mx-auto">
            <Link href="/services" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4">
              <ArrowLeft className="h-4 w-4" /> All Services
            </Link>
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl md:text-3xl font-extrabold mb-2">{category.name}</h1>
                <p className="text-white/70 text-sm md:text-base">{category.description}</p>
                <div className="flex items-center gap-3 mt-3">
                  <div className="flex items-center gap-1">
                    <Users className="h-4 w-4 text-white/60" />
                    <span className="text-sm text-white/80">{providers.length} providers nearby</span>
                  </div>
                  {isDemandHigh && (
                    <Badge className="bg-orange-500/20 text-orange-300 border-orange-400/30 gap-1">
                      <TrendingUp className="h-3 w-3" /> High Demand
                    </Badge>
                  )}
                </div>
              </div>
              <div className="text-right shrink-0">
                <div className="text-2xl font-extrabold text-primary">{formatCurrency(displayPrice)}</div>
                <div className="text-xs text-white/60">per {category.unit}</div>
                {multiplier > 1 && (
                  <div className="text-xs text-orange-300 mt-0.5">{multiplier}x surge</div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 py-6">
          {/* Quick Book */}
          <div className="bg-white rounded-2xl border border-border p-5 mb-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex-1">
              <h3 className="font-semibold text-sm">Book Any Available Provider</h3>
              <p className="text-xs text-muted-foreground mt-0.5">We will match you with the best provider near you</p>
            </div>
            <Button className="bg-primary text-white hover:bg-primary/90 shrink-0" onClick={handleBookAny}>
              Book Now — {formatCurrency(displayPrice)}
            </Button>
          </div>

          {/* Map View CTA */}
          <Link
            href={`/map?categoryId=${id}`}
            className="flex items-center justify-between bg-secondary text-white rounded-2xl p-4 mb-6 hover:opacity-90 transition-opacity"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
              </div>
              <div>
                <p className="font-semibold text-sm">View Providers on Map</p>
                <p className="text-xs text-white/60">See locations & estimated arrival times</p>
              </div>
            </div>
            <svg className="w-5 h-5 text-white/60" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
          </Link>

          {/* Provider List */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-bold text-lg">Available Providers</h2>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value as typeof sortBy)}
                className="text-xs border border-border rounded-lg px-2 py-1.5 bg-white text-foreground"
              >
                <option value="rating">Best Rated</option>
                <option value="distance">Nearest</option>
                <option value="price">Lowest Price</option>
              </select>
            </div>
            <div className="relative mb-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search providers..."
                className="pl-9 text-sm bg-white"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>
          </div>

          {filteredProviders.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredProviders.map(p => (
                <ProviderCard key={p.id} provider={p} onBook={handleBook} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-border">
              <Users className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-muted-foreground font-medium">No providers found</p>
              <p className="text-xs text-muted-foreground mt-1">Try searching with a different name</p>
            </div>
          )}
        </div>
      </main>
      <BottomNav />
    </div>
  )
}

export default function ServiceDetailPage() {
  return <AppProvider><ServiceDetailContent /></AppProvider>
}
