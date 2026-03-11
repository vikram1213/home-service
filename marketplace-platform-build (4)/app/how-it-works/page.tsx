'use client'
import Link from 'next/link'
import { Search, CalendarDays, MapPin, Star, Shield, Zap, CheckCircle, ArrowRight } from 'lucide-react'
import AppShell from '@/components/AppShell'
import { Button } from '@/components/ui/button'

const STEPS = [
  {
    n: '01', icon: Search,
    title: 'Browse & Search',
    desc: 'Search from 15+ home service categories. Use filters to find exactly what you need — electrician, plumber, cook, cleaner and more.',
    color: 'bg-blue-100 text-blue-600',
  },
  {
    n: '02', icon: MapPin,
    title: 'View on Map',
    desc: 'See all available providers near you on a live map. Check distance, estimated arrival time, and ratings at a glance.',
    color: 'bg-green-100 text-green-600',
  },
  {
    n: '03', icon: CalendarDays,
    title: 'Book Instantly',
    desc: 'Choose your preferred provider or let us auto-match you. Select date, time, and address. Confirm your booking in seconds.',
    color: 'bg-primary/10 text-primary',
  },
  {
    n: '04', icon: Zap,
    title: 'Provider Confirms',
    desc: 'Your chosen provider receives the request and confirms. You get real-time notifications at every step.',
    color: 'bg-yellow-100 text-yellow-600',
  },
  {
    n: '05', icon: MapPin,
    title: 'Track Live',
    desc: 'Watch your provider travel to your location on a live map. Chat directly with them if needed.',
    color: 'bg-purple-100 text-purple-600',
  },
  {
    n: '06', icon: Star,
    title: 'Rate & Review',
    desc: 'After service completion, rate your experience. Your feedback helps maintain quality across the platform.',
    color: 'bg-orange-100 text-orange-600',
  },
]

const SAFETY = [
  'All providers are background-verified before activation',
  'Government ID and address proof required',
  'Providers undergo document review by admin',
  'Rating system ensures quality accountability',
  'Report any misconduct directly from the app',
  '24/7 emergency helpline for urgent issues',
]

export default function HowItWorksPage() {
  return (
    <AppShell>
      <main>
        {/* Hero */}
        <section className="bg-secondary text-white py-14 px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-3xl md:text-4xl font-extrabold mb-4 text-balance">
              How <span className="text-primary">Pathak & Sons</span> Works
            </h1>
            <p className="text-white/70 text-base leading-relaxed max-w-xl mx-auto">
              From search to service completion — book trusted home professionals in minutes.
            </p>
          </div>
        </section>

        {/* Steps */}
        <section className="max-w-4xl mx-auto px-4 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {STEPS.map(step => {
              const Icon = step.icon
              return (
                <div key={step.n} className="bg-white rounded-2xl border border-border p-6 flex gap-4 shadow-sm">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${step.color}`}>
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-muted-foreground">{step.n}</span>
                      <h3 className="font-bold text-base">{step.title}</h3>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* Safety */}
        <section className="bg-muted py-12 px-4">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center gap-3 mb-6">
              <Shield className="h-7 w-7 text-primary" />
              <h2 className="text-2xl font-extrabold">Safety First</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {SAFETY.map(item => (
                <div key={item} className="flex items-start gap-2.5 bg-white rounded-xl p-3 border border-border">
                  <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-muted-foreground">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="max-w-3xl mx-auto px-4 py-12 text-center">
          <h2 className="text-2xl font-extrabold mb-3">Ready to Get Started?</h2>
          <p className="text-muted-foreground text-sm mb-6">Book your first service in under 2 minutes.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button size="lg" asChild className="bg-primary text-white hover:bg-primary/90">
              <Link href="/services">Browse Services <ArrowRight className="h-4 w-4 ml-2" /></Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/map">View on Map</Link>
            </Button>
          </div>
        </section>
      </main>
    </AppShell>
  )
}
