"use client"
import Link from "next/link"
import { useState, useEffect } from "react"
import {
  Search, MapPin, Star, Shield, Clock, CheckCircle,
  Zap, Wrench, ChefHat, Sparkles, Car, Hammer, Heart, Phone,
  ChevronRight, Award, Users, TrendingUp, Send, MessageSquare,
} from "lucide-react"
import { SERVICE_CATEGORIES, getApprovedProviders, addReview } from "@/lib/store"
import AppShell from "@/components/AppShell"

const ICON_MAP: Record<string, React.ElementType> = {
  Zap, Wrench, ChefHat, Sparkles, Car, Shield, Hammer, Heart
}

const STATS = [
  { value: "50,000+", label: "Happy Customers", icon: Users },
  { value: "2,000+", label: "Verified Providers", icon: Shield },
  { value: "15+", label: "Service Types", icon: TrendingUp },
  { value: "4.8 / 5", label: "Average Rating", icon: Star },
]

const HOW_STEPS = [
  { n: "1", title: "Pick a Service", desc: "Browse 15+ professional services for your home." },
  { n: "2", title: "Choose a Provider", desc: "See ratings, distance and reviews of nearby pros." },
  { n: "3", title: "Book Instantly", desc: "Confirm your slot and get a booking receipt." },
  { n: "4", title: "Track & Pay", desc: "Watch the provider arrive on map and pay after." },
]

// ─── Provider Feedback Card ────────────────────────────────────

function ProviderFeedbackCard({ prov }: { prov: ReturnType<typeof getApprovedProviders>[0] }) {
  const [showFeedback, setShowFeedback] = useState(false)
  const [rating, setRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [comment, setComment] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmitFeedback = async () => {
    if (!rating || !comment.trim()) return
    setSubmitting(true)
    await new Promise(r => setTimeout(r, 600))
    addReview({
      bookingId: 'direct_' + Date.now(),
      customerId: 'guest_' + Date.now(),
      customerName: 'Guest Customer',
      providerId: prov.id,
      rating,
      comment: comment.trim(),
    })
    setSubmitted(true)
    setSubmitting(false)
  }

  const displayRating = hoverRating || rating

  return (
    <div className="bg-white rounded-xl border border-border hover:border-primary/40 hover:shadow-md transition-all overflow-hidden">
      <Link href={`/providers/${prov.id}`} className="block p-4">
        {/* Profile Image */}
        <div className="relative mb-3">
          {prov.avatar && prov.avatar.startsWith('data:image') ? (
            <img
              src={prov.avatar}
              alt={`Profile photo of ${prov.name}, a ${prov.category} professional`}
              className="w-full h-32 object-cover rounded-lg"
            />
          ) : prov.portfolio.length > 0 && prov.portfolio[0].url && !prov.portfolio[0].url.includes('placehold') ? (
            <img
              src={prov.portfolio[0].url}
              alt={`Work photo from provider ${prov.name}`}
              className="w-full h-32 object-cover rounded-lg"
            />
          ) : (
            <div className="w-full h-32 rounded-lg bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-border">
              <span className="text-4xl font-extrabold text-primary/40">{prov.name.charAt(0)}</span>
            </div>
          )}
          <div className={`absolute bottom-2 right-2 text-[10px] px-2 py-0.5 rounded-full font-medium ${
            prov.isAvailable ? "bg-green-500 text-white" : "bg-gray-500 text-white"
          }`}>
            {prov.isAvailable ? "Available" : "Busy"}
          </div>
        </div>

        <div className="flex items-center gap-2 mb-2">
          <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-sm shrink-0">
            {prov.name.charAt(0)}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{prov.name}</p>
            <p className="text-xs text-muted-foreground capitalize">{prov.category}</p>
          </div>
        </div>

        <div className="flex items-center gap-1 mb-2">
          {[1,2,3,4,5].map(i => (
            <Star key={i} className={`w-3 h-3 ${i <= Math.round(prov.rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
          ))}
          <span className="text-xs font-bold ml-1">{prov.rating || 'New'}</span>
          {prov.reviewCount > 0 && <span className="text-xs text-muted-foreground">({prov.reviewCount})</span>}
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-primary">From ₹{SERVICE_CATEGORIES.find(c => c.id === prov.categoryId)?.basePrice ?? 299}</span>
          <span className="text-xs text-muted-foreground">{prov.completedJobs} jobs</span>
        </div>
      </Link>

      {/* Feedback Section */}
      <div className="border-t border-border px-4 py-3">
        {!showFeedback ? (
          <button
            onClick={() => setShowFeedback(true)}
            className="w-full flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors py-1"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Leave a Rating
          </button>
        ) : submitted ? (
          <div className="flex items-center justify-center gap-1.5 text-xs text-green-600 py-1">
            <CheckCircle className="w-3.5 h-3.5" />
            Thank you for your feedback!
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-1">
              {[1,2,3,4,5].map(i => (
                <button
                  key={i}
                  onMouseEnter={() => setHoverRating(i)}
                  onMouseLeave={() => setHoverRating(0)}
                  onClick={() => setRating(i)}
                  className="p-0.5"
                >
                  <Star className={`w-5 h-5 transition-colors ${i <= displayRating ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground/30"}`} />
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={e => setComment(e.target.value)}
              placeholder="Share your experience..."
              rows={2}
              className="w-full border border-border rounded-lg px-2.5 py-2 text-xs resize-none outline-none focus:ring-1 focus:ring-primary/30 placeholder:text-muted-foreground"
            />
            <div className="flex gap-1.5">
              <button
                onClick={() => setShowFeedback(false)}
                className="flex-1 border border-border rounded-lg py-1.5 text-xs text-muted-foreground hover:bg-muted transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitFeedback}
                disabled={!rating || !comment.trim() || submitting}
                className="flex-1 bg-primary text-white rounded-lg py-1.5 text-xs font-medium disabled:opacity-50 hover:bg-primary/90 transition-colors flex items-center justify-center gap-1"
              >
                {submitting ? <Clock className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                Submit
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

function TopProvidersSection({ topProviders }: { topProviders: ReturnType<typeof getApprovedProviders> }) {
  return (
    <section className="max-w-5xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-lg md:text-2xl font-bold text-foreground">Top Rated Providers</h2>
          <p className="text-sm text-muted-foreground mt-0.5">Verified and background-checked professionals</p>
        </div>
        <Link href="/providers" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
          See all <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {topProviders.map(prov => (
          <ProviderFeedbackCard key={prov.id} prov={prov} />
        ))}
      </div>
    </section>
  )
}

// ─── Home Page ─────────────────────────────────────────────────

export default function HomePage() {
  const [search, setSearch] = useState("")
  const [providers, setProviders] = useState<ReturnType<typeof getApprovedProviders>>([])

  useEffect(() => { setProviders(getApprovedProviders()) }, [])

  const featured = SERVICE_CATEGORIES.slice(0, 8)
  const filtered = search
    ? SERVICE_CATEGORIES.filter(s => s.name.toLowerCase().includes(search.toLowerCase()))
    : featured

  const topProviders = providers.sort((a, b) => b.rating - a.rating).slice(0, 4)

  return (
    <AppShell>
      {/* ── Hero ─────────────────────────────────────────── */}
      <section className="bg-secondary relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-primary/10" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white/5" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 py-14 md:py-20">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-1.5 bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-xs font-semibold mb-4">
              <Award className="w-3 h-3" />
              Trusted by 50,000+ families across India
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold text-white leading-tight text-balance mb-4">
              Home Services,{" "}
              <span className="text-primary">Delivered Fast</span>
            </h1>
            <p className="text-white/70 text-sm md:text-base leading-relaxed mb-8 text-pretty">
              Book verified electricians, plumbers, cooks, cleaners and more — right at your doorstep, within minutes.
            </p>

            {/* Search */}
            <div className="flex items-center gap-2 bg-white rounded-xl p-1.5 shadow-xl max-w-lg">
              <div className="flex items-center gap-2 flex-1 px-3">
                <Search className="w-4 h-4 text-muted-foreground shrink-0" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search — electrician, cook, plumber..."
                  className="flex-1 text-sm bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
                />
              </div>
              <Link
                href={search ? `/services?q=${encodeURIComponent(search)}` : "/services"}
                className="bg-primary text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors shrink-0"
              >
                Search
              </Link>
            </div>
            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <div className="flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-white/40" />
                <span className="text-xs text-white/40">Serving Indore, Bhopal, Delhi &amp; nearby cities</span>
              </div>
              <Link
                href="/map"
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium px-3 py-1.5 rounded-full transition-colors border border-white/20"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                View on Map
              </Link>
              <Link
                href="/download"
                className="flex items-center gap-1.5 bg-primary hover:bg-primary/90 text-white text-xs font-semibold px-3 py-1.5 rounded-full transition-colors"
              >
                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                Download App
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ────────────────────────────────────── */}
      <section className="bg-primary">
        <div className="max-w-5xl mx-auto px-4 py-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {STATS.map(s => (
              <div key={s.label} className="text-center">
                <p className="text-2xl font-extrabold text-white">{s.value}</p>
                <p className="text-xs text-white/70 mt-0.5">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Services Grid ────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg md:text-2xl font-bold text-foreground">Our Services</h2>
            <p className="text-sm text-muted-foreground mt-0.5">Everything your home needs</p>
          </div>
          <Link href="/services" className="flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {(search ? filtered : featured).map(service => {
            const Icon = ICON_MAP[service.icon] || Zap
            return (
              <Link
                key={service.id}
                href={`/services/${service.id}`}
                className="bg-white rounded-xl p-4 border border-border hover:border-primary/40 hover:shadow-md transition-all group"
              >
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center text-primary mb-3 group-hover:bg-primary group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <p className="font-semibold text-sm text-foreground leading-tight">{service.name}</p>
                <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{service.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs font-bold text-primary">From ₹{service.basePrice}</span>
                  <span className="text-[11px] text-green-600 font-medium">Available nearby</span>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

      {/* ── How It Works ─────────────────────────────────── */}
      <section className="bg-muted py-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="text-center mb-7">
            <h2 className="text-lg md:text-2xl font-bold text-foreground">How It Works</h2>
            <p className="text-sm text-muted-foreground mt-1">Book a service in under 2 minutes</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {HOW_STEPS.map(step => (
              <div key={step.n} className="bg-white rounded-xl p-5 border border-border text-center">
                <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-extrabold text-sm mx-auto mb-3">
                  {step.n}
                </div>
                <p className="font-semibold text-sm text-foreground mb-1">{step.title}</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Top Providers ────────────────────────────────── */}
      <TopProvidersSection topProviders={topProviders} />

      {/* ── Safety Banner ────────────────────────────────── */}
      <section className="bg-secondary py-10">
        <div className="max-w-5xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="flex-1">
              <h2 className="text-lg md:text-2xl font-bold text-white mb-2">Your Safety is Our Priority</h2>
              <p className="text-white/65 text-sm leading-relaxed mb-4">
                Every provider is background-verified, document-checked and rated by real customers before they go live on the platform.
              </p>
              <div className="flex flex-wrap gap-4">
                {["ID Verified", "Background Check", "Insured Work", "24x7 Support"].map(f => (
                  <div key={f} className="flex items-center gap-1.5 text-white/80 text-xs font-medium">
                    <CheckCircle className="w-4 h-4 text-primary" />
                    {f}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/auth/register" className="bg-primary text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-primary/90 transition-colors text-center">
                Book a Service
              </Link>
              <Link href="/auth/register?role=provider" className="border border-white/20 bg-white/10 text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-white/20 transition-colors text-center">
                Join as Provider
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Emergency ────────────────────────────────────── */}
      <section className="max-w-5xl mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center gap-4">
          <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center shrink-0">
            <Phone className="w-5 h-5 text-red-500" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-red-900 text-sm">Emergency Helpline</p>
            <p className="text-xs text-red-600 mt-0.5">Water leaks, power failures, urgent repairs — call us 24x7</p>
          </div>
          <a href="tel:+911800123456" className="bg-red-500 text-white text-xs font-semibold px-4 py-2 rounded-lg hover:bg-red-600 transition-colors shrink-0">
            Call Now
          </a>
        </div>
      </section>

      {/* ── Footer ───────────────────────────────────────── */}
      <footer className="bg-secondary border-t border-white/10">
        <div className="max-w-5xl mx-auto px-4 py-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                  <span className="text-white font-extrabold text-xs">P&S</span>
                </div>
                <span className="text-white font-bold text-sm">Pathak &amp; Sons</span>
              </div>
              <p className="text-xs text-white/50 leading-relaxed">
                Connecting households with trusted, verified service professionals across India.
              </p>
            </div>
            <div>
              <p className="font-semibold text-white text-xs uppercase tracking-wide mb-3">Services</p>
              {["Electrician","Plumber","Cook","Cleaner","Driver"].map(s => (
                <Link key={s} href={`/services?q=${s}`} className="block text-xs text-white/50 hover:text-white py-1 transition-colors">{s}</Link>
              ))}
            </div>
            <div>
              <p className="font-semibold text-white text-xs uppercase tracking-wide mb-3">Company</p>
              {[
                { label: "How it Works", href: "/how-it-works" },
                { label: "Browse Providers", href: "/providers" },
                { label: "Join as Provider", href: "/auth/register?role=provider" },
                { label: "Safety", href: "/safety" },
              ].map(i => (
                <Link key={i.href} href={i.href} className="block text-xs text-white/50 hover:text-white py-1 transition-colors">{i.label}</Link>
              ))}
            </div>
            <div>
              <p className="font-semibold text-white text-xs uppercase tracking-wide mb-3">Legal</p>
              {[
                { label: "Terms & Conditions", href: "/legal/terms" },
                { label: "Privacy Policy", href: "/legal/privacy" },
                { label: "Provider Agreement", href: "/legal/provider-agreement" },
              ].map(i => (
                <Link key={i.href} href={i.href} className="block text-xs text-white/50 hover:text-white py-1 transition-colors">{i.label}</Link>
              ))}
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-2">
            <p className="text-xs text-white/40">© 2025 Services by Pathak &amp; Sons. All rights reserved.</p>
            <div className="flex items-center gap-1 text-xs text-white/40">
              <Phone className="w-3 h-3" />
              +91 98765 43210
            </div>
          </div>
        </div>
      </footer>
    </AppShell>
  )
}
