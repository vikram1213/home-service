'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Navigation, MapPin, Star, Clock, Zap,
  ChevronUp, ChevronDown, Search, Filter, Loader2,
  Phone, MessageSquare, X, CheckCircle, TrendingUp,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { AppProvider, useApp } from '@/lib/context'
import {
  SERVICE_CATEGORIES, getApprovedProviders,
  formatCurrency, getDemandMultiplier,
} from '@/lib/store'
import type { Provider, ServiceCategory } from '@/lib/types'

// ─── Haversine distance in km ──────────────────────────────────
function distance(lat1: number, lng1: number, lat2: number, lng2: number) {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

// ─── Provider card (bottom sheet item) ────────────────────────
function ProviderListItem({
  provider, category, userLat, userLng, selected, onClick, onBook,
}: {
  provider: Provider
  category?: ServiceCategory
  userLat: number
  userLng: number
  selected: boolean
  onClick: () => void
  onBook: () => void
}) {
  const dist = distance(userLat, userLng, provider.location.lat, provider.location.lng)
  const arrivalMin = Math.round(dist * 4 + 3) // rough estimate

  return (
    <div
      onClick={onClick}
      className={`flex items-center gap-3 p-3 rounded-2xl border cursor-pointer transition-all ${
        selected ? 'border-primary bg-primary/5 shadow-sm' : 'border-border bg-white hover:border-primary/30'
      }`}
    >
      <Avatar className="h-12 w-12 shrink-0">
        <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">
          {provider.name.charAt(0)}
        </AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-1.5 mb-0.5">
          <p className="font-semibold text-sm truncate">{provider.name}</p>
          {provider.isAvailable && (
            <span className="w-2 h-2 rounded-full bg-green-500 shrink-0 animate-pulse" />
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground flex-wrap">
          <span className="flex items-center gap-0.5">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            {provider.rating || 'New'}
          </span>
          <span className="flex items-center gap-0.5">
            <MapPin className="h-3 w-3" />
            {dist.toFixed(1)} km
          </span>
          <span className="flex items-center gap-0.5">
            <Clock className="h-3 w-3" />
            ~{arrivalMin} min
          </span>
        </div>
      </div>
      <div className="text-right shrink-0">
        <p className="text-sm font-bold text-foreground">
          {formatCurrency(Math.round((category?.basePrice || 299) * provider.priceMultiplier))}
        </p>
        <Button
          size="sm"
          className="mt-1 h-7 text-xs bg-primary text-white hover:bg-primary/90 px-3"
          onClick={e => { e.stopPropagation(); onBook() }}
        >
          Book
        </Button>
      </div>
    </div>
  )
}

// ─── Main Map Content ─────────────────────────────────────────
function MapContent() {
  const params = useSearchParams()
  const router = useRouter()
  const { user } = useApp()
  const mapRef = useRef<HTMLDivElement>(null)
  const leafletRef = useRef<{ map: unknown; markers: unknown[] } | null>(null)

  const categoryId = params.get('categoryId') || ''
  const bookingId = params.get('bookingId') || ''

  const [providers, setProviders] = useState<Provider[]>([])
  const [selected, setSelected] = useState<Provider | null>(null)
  const [sheetOpen, setSheetOpen] = useState(true)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState(categoryId)
  const [userPos, setUserPos] = useState({ lat: 22.7196, lng: 75.8577 }) // Default: Indore
  const [userAddress, setUserAddress] = useState('')
  const [geocoding, setGeocoding] = useState(false)
  const [locating, setLocating] = useState(false)
  const [mapReady, setMapReady] = useState(false)
  const [liveTrack, setLiveTrack] = useState(false)

  const category = SERVICE_CATEGORIES.find(c => c.id === filterCat)
  const multiplier = getDemandMultiplier(filterCat)

  // Load providers
  useEffect(() => {
    const all = getApprovedProviders()
    setProviders(filterCat ? all.filter(p => p.categoryId === filterCat) : all)
  }, [filterCat])

  // Get user location via GPS
  const locateMe = useCallback(() => {
    if (!navigator.geolocation) return
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      pos => {
        setUserPos({ lat: pos.coords.latitude, lng: pos.coords.longitude })
        setLocating(false)
      },
      () => setLocating(false),
      { enableHighAccuracy: true, timeout: 8000 }
    )
  }, [])

  // Geocode a typed address to lat/lng using Nominatim (free OpenStreetMap API)
  const geocodeAddress = useCallback(async (addr: string) => {
    if (!addr.trim()) return
    setGeocoding(true)
    try {
      const query = encodeURIComponent(addr.trim())
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?q=${query}&format=json&limit=1&countrycodes=in`,
        { headers: { 'Accept-Language': 'en', 'User-Agent': 'PathakAndSons/1.0' } }
      )
      const data = await res.json()
      if (data && data.length > 0) {
        const { lat, lon } = data[0]
        setUserPos({ lat: parseFloat(lat), lng: parseFloat(lon) })
      }
    } catch {
      // silently ignore — GPS location remains active
    } finally {
      setGeocoding(false)
    }
  }, [])

  // ── Initialise Leaflet Map ────────────────────────────────────
  useEffect(() => {
    if (!mapRef.current || mapReady) return

    let mounted = true

    Promise.all([
      import('leaflet'),
      // @ts-ignore
      import('leaflet/dist/leaflet.css').catch(() => {}),
    ]).then(([L]) => {
      if (!mounted || !mapRef.current) return

      // Fix default icon paths
      // @ts-ignore
      delete L.Icon.Default.prototype._getIconUrl
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
        iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
        shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
      })

      const map = L.map(mapRef.current!, {
        center: [userPos.lat, userPos.lng],
        zoom: 13,
        zoomControl: false,
      })

      // OpenStreetMap tile layer
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
        maxZoom: 19,
      }).addTo(map)

      // Zoom control bottom-right
      L.control.zoom({ position: 'bottomright' }).addTo(map)

      leafletRef.current = { map, markers: [] }
      setMapReady(true)
    }).catch(console.error)

    return () => { mounted = false }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mapRef.current])

  // ── Update Markers when providers/map ready ───────────────────
  useEffect(() => {
    if (!mapReady || !leafletRef.current) return

    import('leaflet').then(L => {
      const { map, markers } = leafletRef.current!
      const m = map as ReturnType<typeof L.map>

      // Remove old markers
      ;(markers as ReturnType<typeof L.marker>[]).forEach(mk => mk.remove())
      leafletRef.current!.markers = []

      // User marker
      const userIcon = L.divIcon({
        html: `<div style="width:18px;height:18px;background:#3b82f6;border:3px solid white;border-radius:50%;box-shadow:0 2px 8px rgba(59,130,246,0.6)"></div>`,
        className: '',
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      })
      const userMark = L.marker([userPos.lat, userPos.lng], { icon: userIcon })
        .addTo(m)
        .bindPopup(`<b>Your Location</b>${userAddress ? `<br/><span style="color:#64748b;font-size:12px">${userAddress}</span>` : ''}`)
      leafletRef.current!.markers.push(userMark)

      // Provider markers
      const visible = providers.filter(p =>
        p.name.toLowerCase().includes(search.toLowerCase())
      )
      visible.forEach(prov => {
        const isOnline = prov.isAvailable
        const isSel = selected?.id === prov.id
        const cat = SERVICE_CATEGORIES.find(c => c.id === prov.categoryId)

        const icon = L.divIcon({
          html: `
            <div style="
              background:${isSel ? '#ea580c' : isOnline ? '#22c55e' : '#94a3b8'};
              color:white;
              border:3px solid white;
              border-radius:50%;
              width:${isSel ? '42px' : '34px'};
              height:${isSel ? '42px' : '34px'};
              display:flex;
              align-items:center;
              justify-content:center;
              font-weight:800;
              font-size:${isSel ? '15px' : '12px'};
              box-shadow:0 3px 12px rgba(0,0,0,0.3);
              transition:all 0.2s;
            ">${prov.name.charAt(0)}</div>
            ${isSel ? `<div style="position:absolute;bottom:-5px;left:50%;transform:translateX(-50%);width:8px;height:8px;background:#ea580c;border-radius:50%"></div>` : ''}
          `,
          className: '',
          iconSize: [isSel ? 42 : 34, isSel ? 42 : 34],
          iconAnchor: [isSel ? 21 : 17, isSel ? 21 : 17],
        })

        const dist = distance(userPos.lat, userPos.lng, prov.location.lat, prov.location.lng)
        const mk = L.marker([prov.location.lat, prov.location.lng], { icon })
          .addTo(m)
          .bindPopup(`
            <div style="min-width:160px;font-family:sans-serif">
              <b style="font-size:14px">${prov.name}</b><br/>
              <span style="color:#64748b;font-size:12px">${cat?.name || prov.category}</span><br/>
              <div style="margin-top:6px;font-size:12px">
                ⭐ ${prov.rating || 'New'} &nbsp;•&nbsp; 📍 ${dist.toFixed(1)} km
              </div>
              <div style="margin-top:4px">
                <span style="
                  background:${isOnline ? '#dcfce7' : '#f1f5f9'};
                  color:${isOnline ? '#166534' : '#64748b'};
                  padding:2px 8px;border-radius:20px;font-size:11px
                ">${isOnline ? '● Available' : '○ Busy'}</span>
              </div>
            </div>
          `, { maxWidth: 220 })
          .on('click', () => setSelected(prov))

        leafletRef.current!.markers.push(mk)
      })

      // If selected, draw route line
      if (selected) {
        const routeLine = (L as unknown as { polyline: typeof L.polyline }).polyline(
          [[userPos.lat, userPos.lng], [selected.location.lat, selected.location.lng]],
          { color: '#ea580c', weight: 3, opacity: 0.7, dashArray: '8, 8' }
        ).addTo(m)
        leafletRef.current!.markers.push(routeLine as unknown as ReturnType<typeof L.marker>)
        m.fitBounds(
          (L as unknown as { latLngBounds: typeof L.latLngBounds }).latLngBounds(
            [[userPos.lat, userPos.lng], [selected.location.lat, selected.location.lng]]
          ),
          { padding: [60, 60] }
        )
      } else {
        m.setView([userPos.lat, userPos.lng], 13)
      }
    })
  }, [mapReady, providers, selected, userPos, search])

  const filtered = providers.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => {
    const da = distance(userPos.lat, userPos.lng, a.location.lat, a.location.lng)
    const db = distance(userPos.lat, userPos.lng, b.location.lat, b.location.lng)
    return da - db
  })

  const handleBook = (provider: Provider) => {
    if (!user) { router.push('/auth/login'); return }
    router.push(`/booking/new?categoryId=${provider.categoryId}&providerId=${provider.id}`)
  }

  return (
    <div className="relative w-full h-screen overflow-hidden bg-muted">
      {/* ── Top Bar ───────────────────────────────────────── */}
      <div className="absolute top-0 left-0 right-0 z-[1000] px-3 pt-3 pb-2 flex flex-col gap-2">
        {/* Row 1: back + category chips */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="bg-white shadow-md hover:bg-white h-10 w-10 rounded-xl shrink-0"
            onClick={() => router.back()}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>

          {/* Category filter chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto flex-1 no-scrollbar">
            <button
              onClick={() => setFilterCat('')}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold shadow transition-all ${
                !filterCat ? 'bg-primary text-white' : 'bg-white text-foreground hover:bg-primary/10'
              }`}
            >
              All
            </button>
            {SERVICE_CATEGORIES.slice(0, 6).map(c => (
              <button
                key={c.id}
                onClick={() => setFilterCat(filterCat === c.id ? '' : c.id)}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold shadow transition-all ${
                  filterCat === c.id ? 'bg-primary text-white' : 'bg-white text-foreground hover:bg-primary/10'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {/* Row 2: address search box */}
        <div className="flex items-center gap-2 bg-white rounded-xl shadow-md px-3 py-2 border border-border/50">
          <MapPin className="h-4 w-4 text-primary shrink-0" />
          <input
            type="text"
            value={userAddress}
            onChange={e => setUserAddress(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') geocodeAddress(userAddress) }}
            placeholder="Enter area or address (e.g. Vijay Nagar, Indore)..."
            className="flex-1 text-sm outline-none bg-transparent placeholder:text-muted-foreground"
          />
          {geocoding ? (
            <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0" />
          ) : (
            <button
              onClick={() => geocodeAddress(userAddress)}
              className="shrink-0 bg-primary text-white rounded-lg px-3 py-1 text-xs font-semibold hover:bg-primary/90 transition-colors"
            >
              Search
            </button>
          )}
        </div>
      </div>

      {/* ── Map Container ─────────────────────────────────── */}
      <div ref={mapRef} className="absolute inset-0 z-0" />

      {/* Loading overlay */}
      {!mapReady && (
        <div className="absolute inset-0 z-50 bg-muted flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto mb-3" />
            <p className="text-sm text-muted-foreground">Loading map...</p>
          </div>
        </div>
      )}

      {/* ── Locate Me Button ──────────────────────────────── */}
      <button
        onClick={locateMe}
        disabled={locating}
        className="absolute right-4 z-[999] bg-white shadow-md rounded-xl p-3 hover:bg-primary/5 transition-all"
        style={{ bottom: sheetOpen ? '52%' : '7rem' }}
      >
        {locating ? (
          <Loader2 className="h-5 w-5 animate-spin text-primary" />
        ) : (
          <Navigation className="h-5 w-5 text-primary" />
        )}
      </button>

      {/* ── Provider Count Badge ──────────────────────────── */}
      <div className="absolute left-4 z-[999]" style={{ bottom: sheetOpen ? '52%' : '7rem', marginBottom: '0.5rem' }}>
        <div className="bg-white shadow-md rounded-xl px-3 py-2 flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
          <span className="text-xs font-semibold">{providers.filter(p => p.isAvailable).length} available</span>
        </div>
      </div>

      {/* ── Demand Badge ──────────────────────────────────── */}
      {filterCat && multiplier > 1.1 && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[999]">
          <Badge className="bg-orange-500 text-white shadow-lg gap-1 px-3 py-1.5">
            <TrendingUp className="h-3 w-3" />
            {multiplier}x Surge Pricing Active
          </Badge>
        </div>
      )}

      {/* ── Bottom Sheet ──────────────────────────────────── */}
      <div
        className={`absolute bottom-0 left-0 right-0 z-[999] bg-white rounded-t-3xl shadow-[0_-8px_32px_rgba(0,0,0,0.15)] transition-all duration-300 ${
          sheetOpen ? 'h-[50%]' : 'h-[5.5rem]'
        }`}
      >
        {/* Sheet Handle */}
        <div
          className="flex justify-center pt-2.5 pb-1 cursor-pointer"
          onClick={() => setSheetOpen(!sheetOpen)}
        >
          <div className="w-10 h-1 rounded-full bg-border" />
        </div>

        {/* Sheet Header */}
        <div className="px-4 pb-3 flex items-center justify-between">
          <div>
            <h2 className="font-bold text-base">
              {filterCat ? `${category?.name} Providers` : 'Nearby Providers'}
            </h2>
            <p className="text-xs text-muted-foreground">
              {filtered.length} found near you
            </p>
          </div>
          <button
            onClick={() => setSheetOpen(!sheetOpen)}
            className="w-8 h-8 rounded-full bg-muted flex items-center justify-center"
          >
            {sheetOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronUp className="h-4 w-4" />}
          </button>
        </div>

        {sheetOpen && (
          <div className="h-[calc(100%-5rem)] flex flex-col">
            {/* Search */}
            <div className="px-4 pb-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search providers..."
                  className="pl-9 text-sm bg-muted border-0"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Provider List */}
            <div className="flex-1 overflow-y-auto px-4 space-y-2 pb-4">
              {filtered.length === 0 ? (
                <div className="text-center py-8">
                  <MapPin className="h-10 w-10 text-muted-foreground/20 mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">No providers in this area</p>
                  <button
                    onClick={() => setFilterCat('')}
                    className="mt-2 text-xs text-primary hover:underline"
                  >
                    Show all categories
                  </button>
                </div>
              ) : (
                filtered.map(prov => (
                  <ProviderListItem
                    key={prov.id}
                    provider={prov}
                    category={category || SERVICE_CATEGORIES.find(c => c.id === prov.categoryId)}
                    userLat={userPos.lat}
                    userLng={userPos.lng}
                    selected={selected?.id === prov.id}
                    onClick={() => setSelected(prev => prev?.id === prov.id ? null : prov)}
                    onBook={() => handleBook(prov)}
                  />
                ))
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Selected Provider Action Bar ──────────────────── */}
      {selected && !sheetOpen && (
        <div className="absolute bottom-24 left-4 right-4 z-[999]">
          <div className="bg-white rounded-2xl shadow-xl border border-border p-4">
            <div className="flex items-center gap-3 mb-3">
              <Avatar className="h-11 w-11 shrink-0">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {selected.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="font-semibold truncate">{selected.name}</p>
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  <span>{selected.rating || 'New'}</span>
                  <span>•</span>
                  <span>{distance(userPos.lat, userPos.lng, selected.location.lat, selected.location.lng).toFixed(1)} km away</span>
                  <span>•</span>
                  <span>~{Math.round(distance(userPos.lat, userPos.lng, selected.location.lat, selected.location.lng) * 4 + 3)} min</span>
                </div>
              </div>
              <button onClick={() => setSelected(null)} className="w-7 h-7 rounded-full bg-muted flex items-center justify-center">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex gap-2">
              <Button
                className="flex-1 bg-primary text-white hover:bg-primary/90 gap-1.5"
                onClick={() => handleBook(selected)}
              >
                <Zap className="h-4 w-4" />
                Book — {formatCurrency(Math.round((SERVICE_CATEGORIES.find(c => c.id === selected.categoryId)?.basePrice || 299) * selected.priceMultiplier))}
              </Button>
              <Link href={`/providers/${selected.id}`}>
                <Button variant="outline" size="icon" className="h-10 w-10">
                  <CheckCircle className="h-4 w-4 text-primary" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function MapPage() {
  return <AppProvider><MapContent /></AppProvider>
}
