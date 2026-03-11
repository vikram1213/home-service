'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Star, MapPin, Clock, CheckCircle, Briefcase,
  Phone, MessageSquare, Flag, Camera, Play, User,
  Languages, Shield, Calendar, X, ZoomIn,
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
  getProviderById, getReviewsForProvider,
  formatDate, formatCurrency, SERVICE_CATEGORIES, getDemandMultiplier,
} from '@/lib/store'
import type { Provider, Review } from '@/lib/types'

function ProviderProfileContent() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { user } = useApp()
  const [provider, setProvider] = useState<Provider | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null)

  useEffect(() => {
    const p = getProviderById(id)
    setProvider(p)
    if (p) setReviews(getReviewsForProvider(p.id))
  }, [id])

  if (!provider) {
    return <div className="min-h-screen flex items-center justify-center"><p className="text-muted-foreground">Provider not found</p></div>
  }

  const category = SERVICE_CATEGORIES.find(c => c.id === provider.categoryId)
  const multiplier = getDemandMultiplier(provider.categoryId)
  const price = category ? Math.round(category.basePrice * multiplier * provider.priceMultiplier) : 0
  const initials = provider.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  const handleBook = () => {
    if (!user) { router.push('/auth/login'); return }
    if (user.role === 'provider') {
      alert('Providers cannot book services. Only customers can book.')
      return
    }
    router.push(`/booking/new?categoryId=${provider.categoryId}&providerId=${provider.id}`)
  }

  const handleChat = () => {
    if (!user) { router.push('/auth/login'); return }
    router.push(`/chat?providerId=${provider.id}`)
  }

  const ratingDistribution = [5, 4, 3, 2, 1].map(stars => ({
    stars,
    count: reviews.filter(r => r.rating === stars).length,
    pct: reviews.length > 0 ? (reviews.filter(r => r.rating === stars).length / reviews.length) * 100 : 0,
  }))

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main>
        {/* Header */}
        <div className="bg-secondary text-white">
          <div className="max-w-3xl mx-auto px-4 py-6">
            <Link href="/providers" className="inline-flex items-center gap-1 text-white/70 hover:text-white text-sm mb-4">
              <ArrowLeft className="h-4 w-4" /> Back
            </Link>

            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                {provider.avatar && provider.avatar.startsWith('data:image') ? (
                  <img
                    src={provider.avatar}
                    alt={`Profile photo of ${provider.name}`}
                    className="h-20 w-20 rounded-2xl object-cover border-4 border-white/20"
                  />
                ) : (
                  <Avatar className="h-20 w-20 border-4 border-white/20">
                    <AvatarFallback className="bg-primary text-white font-bold text-2xl">{initials}</AvatarFallback>
                  </Avatar>
                )}
                {provider.isAvailable && (
                  <span className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-extrabold">{provider.name}</h1>
                  <CheckCircle className="h-4 w-4 text-blue-400" />
                </div>
                <p className="text-white/70 text-sm">{provider.category}</p>
                <div className="flex items-center gap-3 mt-2 flex-wrap">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="font-bold text-sm">{provider.rating || 'New'}</span>
                    {provider.reviewCount > 0 && <span className="text-white/60 text-xs">({provider.reviewCount})</span>}
                  </div>
                  <div className="flex items-center gap-1 text-white/60 text-xs">
                    <Briefcase className="h-3 w-3" />
                    {provider.completedJobs} jobs
                  </div>
                  <div className="flex items-center gap-1 text-white/60 text-xs">
                    <Clock className="h-3 w-3" />
                    ~{provider.responseTime}m response
                  </div>
                </div>

                <div className="flex items-center gap-1 mt-2 text-white/60 text-xs">
                  <MapPin className="h-3 w-3" />
                  {provider.location.address}
                </div>

                {provider.isAvailable ? (
                  <Badge className="mt-2 bg-green-500/20 text-green-300 border-green-400/30">Available Now</Badge>
                ) : (
                  <Badge className="mt-2 bg-white/10 text-white/60">Currently Busy</Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Action Bar */}
        <div className="bg-white border-b border-border sticky top-16 z-30">
          <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
            <div>
              <span className="text-lg font-extrabold text-foreground">
                {category ? formatCurrency(price) : 'Contact for price'}
              </span>
              {category && <span className="text-xs text-muted-foreground">/{category.unit}</span>}
              {multiplier > 1 && <Badge className="ml-2 bg-orange-100 text-orange-700 text-[10px]">{multiplier}x surge</Badge>}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="gap-1" onClick={handleChat}>
                <MessageSquare className="h-4 w-4" /> Chat
              </Button>
              <Button size="sm" className="bg-primary text-white hover:bg-primary/90" onClick={handleBook} disabled={!provider.isAvailable}>
                {provider.isAvailable ? 'Book Now' : 'Not Available'}
              </Button>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 py-6">
          <Tabs defaultValue="about">
            <TabsList className="grid grid-cols-3 mb-6">
              <TabsTrigger value="about">About</TabsTrigger>
              <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
              <TabsTrigger value="reviews">Reviews ({reviews.length})</TabsTrigger>
            </TabsList>

            {/* About Tab */}
            <TabsContent value="about" className="space-y-4">
              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-2 text-sm">About</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{provider.bio || 'No bio provided.'}</p>
              </div>

              <div className="bg-white rounded-2xl border border-border p-5">
                <h3 className="font-semibold mb-3 text-sm">Skills & Expertise</h3>
                <div className="flex flex-wrap gap-2">
                  {provider.skills.map(s => (
                    <Badge key={s} variant="secondary" className="text-xs">{s}</Badge>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Languages className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-semibold">Languages</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{provider.languages.join(', ') || 'Not specified'}</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Shield className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-semibold">Verification</span>
                  </div>
                  <p className="text-xs text-green-600 font-medium">ID Verified</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-semibold">Service Area</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{provider.serviceRadius} km radius</p>
                </div>
                <div className="bg-white rounded-2xl border border-border p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-semibold">Member Since</span>
                  </div>
                  <p className="text-xs text-muted-foreground">{formatDate(provider.joinedAt)}</p>
                </div>
              </div>

              {/* Report */}
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" className="text-muted-foreground gap-1 text-xs" asChild>
                  <Link href={`/report?providerId=${provider.id}`}>
                    <Flag className="h-3 w-3" /> Report Provider
                  </Link>
                </Button>
              </div>
            </TabsContent>

            {/* Portfolio Tab */}
            <TabsContent value="portfolio">
              {provider.portfolio.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {provider.portfolio.map(item => (
                    <button
                      key={item.id}
                      onClick={() => item.type === 'photo' ? setLightboxUrl(item.url) : undefined}
                      className="rounded-xl overflow-hidden border border-border bg-white aspect-square relative group"
                    >
                      {item.type === 'photo' ? (
                        <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full bg-secondary flex flex-col items-center justify-center gap-2">
                          <Play className="h-10 w-10 text-white" />
                          <span className="text-xs text-white/70">Video</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-2">
                        <ZoomIn className="h-6 w-6 text-white" />
                        <p className="text-white text-xs line-clamp-1">{item.caption}</p>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-border">
                  <Camera className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">No portfolio photos yet</p>
                </div>
              )}
            </TabsContent>

            {/* Reviews Tab */}
            <TabsContent value="reviews" className="space-y-4">
              {reviews.length > 0 && (
                <div className="bg-white rounded-2xl border border-border p-5">
                  <div className="flex items-center gap-6">
                    <div className="text-center">
                      <div className="text-4xl font-extrabold text-foreground">{provider.rating}</div>
                      <StarRating value={provider.rating} readonly size="sm" />
                      <p className="text-xs text-muted-foreground mt-1">{provider.reviewCount} reviews</p>
                    </div>
                    <div className="flex-1 space-y-1.5">
                      {ratingDistribution.map(({ stars, count, pct }) => (
                        <div key={stars} className="flex items-center gap-2">
                          <span className="text-xs w-3">{stars}</span>
                          <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                          <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-muted-foreground w-4">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {reviews.length > 0 ? (
                <div className="space-y-3">
                  {reviews.map(r => (
                    <div key={r.id} className="bg-white rounded-2xl border border-border p-4">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-9 w-9">
                          <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                            {r.customerName.charAt(0).toUpperCase()}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className="font-semibold text-sm">{r.customerName}</p>
                            <span className="text-xs text-muted-foreground">{formatDate(r.createdAt)}</span>
                          </div>
                          <StarRating value={r.rating} readonly size="sm" />
                          <p className="text-sm text-muted-foreground mt-1.5 leading-relaxed">{r.comment}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-white rounded-2xl border border-border">
                  <Star className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">No reviews yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Be the first to review!</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <BottomNav />

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
            <X className="h-5 w-5 text-white" />
          </button>
          <img
            src={lightboxUrl}
            alt="Portfolio image full view"
            className="max-w-full max-h-full rounded-xl object-contain"
            onClick={e => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  )
}

export default function ProviderProfilePage() {
  return <AppProvider><ProviderProfileContent /></AppProvider>
}
