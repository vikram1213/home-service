'use client'

import Link from 'next/link'
import {
  Zap, Droplets, Car, ChefHat, Sparkles, Shield, Wrench,
  Paintbrush, Hammer, Bug, TrendingUp,
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import type { ServiceCategory } from '@/lib/types'
import { formatCurrency, getDemandMultiplier } from '@/lib/store'

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Zap, Droplets, Car, ChefHat, Sparkles, Shield, Wrench, Paintbrush, Hammer, Bug,
}

interface Props {
  category: ServiceCategory
  showDemand?: boolean
  compact?: boolean
}

export default function ServiceCard({ category, showDemand = false, compact = false }: Props) {
  const Icon = ICON_MAP[category.icon] || Wrench
  const multiplier = showDemand ? getDemandMultiplier(category.id) : 1.0
  const displayPrice = Math.round(category.basePrice * multiplier)
  const isDemandHigh = multiplier > 1.1

  if (compact) {
    return (
      <Link href={`/services/${category.id}`} className="block">
        <div className="flex flex-col items-center gap-2 p-3 rounded-2xl bg-white border border-border hover:border-primary/40 hover:shadow-md transition-all duration-200 group">
          <div
            className="w-12 h-12 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110"
            style={{ backgroundColor: category.color + '20' }}
          >
            <Icon className="h-6 w-6" style={{ color: category.color }} />
          </div>
          <span className="text-xs font-medium text-center text-foreground line-clamp-1">{category.name}</span>
        </div>
      </Link>
    )
  }

  return (
    <Link href={`/services/${category.id}`} className="block group">
      <div className="service-card bg-white rounded-2xl border border-border p-4 h-full">
        <div className="flex items-start justify-between mb-3">
          <div
            className="w-11 h-11 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: category.color + '20' }}
          >
            <Icon className="h-5 w-5" style={{ color: category.color }} />
          </div>
          {isDemandHigh && showDemand && (
            <Badge className="bg-orange-100 text-orange-700 border-orange-200 text-[10px] gap-0.5 px-1.5">
              <TrendingUp className="h-2.5 w-2.5" />
              High Demand
            </Badge>
          )}
        </div>

        <h3 className="font-semibold text-sm text-foreground mb-1">{category.name}</h3>
        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{category.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-base font-bold text-foreground">{formatCurrency(displayPrice)}</span>
            <span className="text-xs text-muted-foreground">/{category.unit}</span>
          </div>
          {multiplier > 1 && showDemand && (
            <span className="text-[10px] text-orange-600 font-medium">{multiplier}x surge</span>
          )}
        </div>
      </div>
    </Link>
  )
}
