'use client'

import Link from 'next/link'
import { Star, MapPin, Clock, CheckCircle, Briefcase } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import type { Provider } from '@/lib/types'

interface Props {
  provider: Provider
  distance?: number
  onBook?: (provider: Provider) => void
  compact?: boolean
}

export default function ProviderCard({ provider, distance, onBook, compact }: Props) {
  const initials = provider.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-3 bg-white rounded-xl border border-border">
        <Avatar className="h-10 w-10 shrink-0">
          <AvatarImage src={provider.avatar} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold text-sm">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold truncate">{provider.name}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <div className="flex items-center gap-0.5">
              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
              <span className="text-xs font-medium">{provider.rating}</span>
            </div>
            {distance && (
              <span className="text-xs text-muted-foreground">{distance} km away</span>
            )}
          </div>
        </div>
        {provider.isAvailable ? (
          <Badge className="bg-green-100 text-green-700 text-[10px] shrink-0">Available</Badge>
        ) : (
          <Badge variant="secondary" className="text-[10px] shrink-0">Busy</Badge>
        )}
      </div>
    )
  }

  return (
    <div className="service-card bg-white rounded-2xl border border-border overflow-hidden">
      {/* Cover / Header */}
      <div className="h-2 w-full" style={{ backgroundColor: '#e07b29' }} />

      <div className="p-4">
        <div className="flex items-start gap-3 mb-3">
          <div className="relative">
            <Avatar className="h-14 w-14">
              <AvatarImage src={provider.avatar} />
              <AvatarFallback className="bg-primary/10 text-primary font-bold text-lg">{initials}</AvatarFallback>
            </Avatar>
            {provider.isAvailable && (
              <span className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full" />
            )}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-sm text-foreground truncate">{provider.name}</h3>
              <CheckCircle className="h-3.5 w-3.5 text-blue-500 shrink-0" />
            </div>
            <p className="text-xs text-muted-foreground">{provider.category}</p>

            <div className="flex items-center gap-3 mt-1">
              <div className="flex items-center gap-0.5">
                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                <span className="text-xs font-semibold">{provider.rating || 'New'}</span>
                {provider.reviewCount > 0 && (
                  <span className="text-xs text-muted-foreground">({provider.reviewCount})</span>
                )}
              </div>
              <div className="flex items-center gap-0.5 text-muted-foreground">
                <Briefcase className="h-3 w-3" />
                <span className="text-xs">{provider.completedJobs} jobs</span>
              </div>
            </div>
          </div>
        </div>

        {/* Skills */}
        {provider.skills.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {provider.skills.slice(0, 3).map(skill => (
              <Badge key={skill} variant="secondary" className="text-[10px] px-2 py-0">{skill}</Badge>
            ))}
            {provider.skills.length > 3 && (
              <Badge variant="secondary" className="text-[10px] px-2 py-0">+{provider.skills.length - 3}</Badge>
            )}
          </div>
        )}

        {/* Meta */}
        <div className="flex items-center gap-3 mb-3 text-muted-foreground">
          {distance !== undefined && (
            <div className="flex items-center gap-1 text-xs">
              <MapPin className="h-3 w-3" />
              <span>{distance} km</span>
            </div>
          )}
          <div className="flex items-center gap-1 text-xs">
            <Clock className="h-3 w-3" />
            <span>~{provider.responseTime}m response</span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="flex-1 text-xs" asChild>
            <Link href={`/providers/${provider.id}`}>View Profile</Link>
          </Button>
          {onBook && provider.isAvailable && (
            <Button size="sm" className="flex-1 text-xs bg-primary text-white hover:bg-primary/90" onClick={() => onBook(provider)}>
              Book Now
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
