'use client'

import { useState, useEffect } from 'react'
import { Search, SlidersHorizontal, MapPin } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import ProviderCard from '@/components/ProviderCard'
import { AppProvider } from '@/lib/context'
import { getApprovedProviders, SERVICE_CATEGORIES } from '@/lib/store'
import type { Provider } from '@/lib/types'

function ProvidersContent() {
  const [providers, setProviders] = useState<Provider[]>([])
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  useEffect(() => {
    setProviders(getApprovedProviders())
  }, [])

  const filtered = providers.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.category.toLowerCase().includes(search.toLowerCase())
    const matchesCategory = !selectedCategory || p.categoryId === selectedCategory
    const matchesAvailable = !onlyAvailable || p.isAvailable
    return matchesSearch && matchesCategory && matchesAvailable
  })

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-2xl font-extrabold text-foreground">Find Providers</h1>
          <p className="text-sm text-muted-foreground mt-1">Browse verified professionals near you</p>
        </div>

        {/* Search & Filters */}
        <div className="flex gap-2 mb-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search by name or service..." className="pl-9 text-sm bg-white" value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <Button
            variant={onlyAvailable ? 'default' : 'outline'}
            size="sm"
            className={`shrink-0 ${onlyAvailable ? 'bg-primary text-white' : ''}`}
            onClick={() => setOnlyAvailable(!onlyAvailable)}
          >
            Available
          </Button>
        </div>

        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
              !selectedCategory ? 'bg-primary text-white border-primary' : 'bg-white text-muted-foreground border-border'
            }`}
          >
            All
          </button>
          {SERVICE_CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(selectedCategory === cat.id ? null : cat.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all border ${
                selectedCategory === cat.id ? 'bg-primary text-white border-primary' : 'bg-white text-muted-foreground border-border'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Results */}
        <div className="flex items-center justify-between mb-4">
          <p className="text-sm text-muted-foreground">{filtered.length} provider{filtered.length !== 1 ? 's' : ''} found</p>
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(p => (
              <ProviderCard key={p.id} provider={p} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-border">
            <Search className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
            <p className="text-muted-foreground font-medium">No providers found</p>
            <p className="text-xs text-muted-foreground mt-1">Try adjusting your filters</p>
          </div>
        )}
      </main>
      <BottomNav />
    </div>
  )
}

export default function ProvidersPage() {
  return <AppProvider><ProvidersContent /></AppProvider>
}
