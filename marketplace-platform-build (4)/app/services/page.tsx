'use client'

import { useState } from 'react'
import { Search, Filter, SlidersHorizontal } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import ServiceCard from '@/components/ServiceCard'
import { AppProvider } from '@/lib/context'
import { SERVICE_CATEGORIES } from '@/lib/store'

function ServicesContent() {
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  const filtered = SERVICE_CATEGORIES.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.description.toLowerCase().includes(search.toLowerCase())
    return matchesSearch
  })

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-foreground">All Services</h1>
          <p className="text-muted-foreground text-sm mt-1">Find the right professional for every job</p>
        </div>

        {/* Search & Filter */}
        <div className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search services..."
              className="pl-9 text-sm bg-white"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" className="bg-white shrink-0">
            <SlidersHorizontal className="h-4 w-4" />
          </Button>
        </div>

        {/* Results count */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">
            {filtered.length} service{filtered.length !== 1 ? 's' : ''} available
          </p>
          {search && (
            <button onClick={() => setSearch('')} className="text-xs text-primary hover:underline">Clear</button>
          )}
        </div>

        {/* Grid */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
            {filtered.map(cat => (
              <ServiceCard key={cat.id} category={cat} showDemand compact />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No services found</p>
            <p className="text-xs text-muted-foreground mt-1">Try a different search term</p>
          </div>
        )}

        {/* Demand pricing note */}
        <div className="mt-8 bg-amber-50 border border-amber-200 rounded-xl p-4 text-sm">
          <p className="font-semibold text-amber-900 text-xs">Dynamic Pricing Notice</p>
          <p className="text-amber-800 text-xs mt-1 leading-relaxed">
            Prices may vary based on demand. "High Demand" badges indicate surge pricing is in effect.
            Base prices shown; final price calculated at booking.
          </p>
        </div>
      </main>
      <BottomNav />
    </div>
  )
}

export default function ServicesPage() {
  return <AppProvider><ServicesContent /></AppProvider>
}
