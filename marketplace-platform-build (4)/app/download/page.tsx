'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import {
  ArrowLeft, Smartphone, Chrome, MoreVertical, Share2,
  PlusSquare, Download, CheckCircle, Globe, Wifi,
  Bell, Monitor, Apple, Home,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppProvider } from '@/lib/context'

function DownloadContent() {
  const [platform, setPlatform] = useState<'android' | 'ios' | 'desktop'>('android')
  const [deferredPrompt, setDeferredPrompt] = useState<Event | null>(null)
  const [installed, setInstalled] = useState(false)
  const [isStandalone, setIsStandalone] = useState(false)

  useEffect(() => {
    // Detect if already installed as PWA
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsStandalone(true)
    }
    // Detect platform
    const ua = navigator.userAgent.toLowerCase()
    if (/iphone|ipad|ipod/.test(ua)) setPlatform('ios')
    else if (/android/.test(ua)) setPlatform('android')
    else setPlatform('desktop')

    // Capture Android install prompt
    const handler = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e)
    }
    window.addEventListener('beforeinstallprompt', handler)
    window.addEventListener('appinstalled', () => setInstalled(true))
    return () => window.removeEventListener('beforeinstallprompt', handler)
  }, [])

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      // @ts-ignore
      deferredPrompt.prompt()
      // @ts-ignore
      const { outcome } = await deferredPrompt.userChoice
      if (outcome === 'accepted') setInstalled(true)
      setDeferredPrompt(null)
    }
  }

  const features = [
    { icon: Wifi, label: 'Works Offline', desc: 'Browse services even without internet' },
    { icon: Bell, label: 'Push Notifications', desc: 'Get real-time booking updates' },
    { icon: Globe, label: 'No App Store Needed', desc: 'Install directly from your browser' },
    { icon: Monitor, label: 'Fast & Native Feel', desc: 'Full-screen app experience' },
  ]

  const androidSteps = [
    {
      icon: Chrome,
      title: 'Open in Chrome',
      desc: 'Open this page in Google Chrome browser on your Android phone.',
    },
    {
      icon: MoreVertical,
      title: 'Tap the Menu',
      desc: 'Tap the three-dot menu (⋮) in the top-right corner of Chrome.',
    },
    {
      icon: Download,
      title: 'Add to Home Screen',
      desc: 'Tap "Add to Home Screen" or "Install App" from the menu.',
    },
    {
      icon: CheckCircle,
      title: 'Tap Install',
      desc: 'Confirm by tapping "Install" — the app icon will appear on your home screen.',
    },
  ]

  const iosSteps = [
    {
      icon: Globe,
      title: 'Open in Safari',
      desc: 'Open this page in Safari browser on your iPhone or iPad.',
    },
    {
      icon: Share2,
      title: 'Tap Share',
      desc: 'Tap the Share button (rectangle with an arrow) at the bottom of Safari.',
    },
    {
      icon: PlusSquare,
      title: 'Add to Home Screen',
      desc: 'Scroll down and tap "Add to Home Screen" from the share menu.',
    },
    {
      icon: CheckCircle,
      title: 'Tap Add',
      desc: 'Tap "Add" in the top-right corner — the app icon will appear on your home screen.',
    },
  ]

  const steps = platform === 'ios' ? iosSteps : androidSteps

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center hover:bg-muted/70 transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="font-extrabold text-base text-foreground">Download App</h1>
            <p className="text-xs text-muted-foreground">Install on your device</p>
          </div>
        </div>
      </div>

      <div className="max-w-lg mx-auto px-4 py-6 space-y-6">

        {/* Already Installed Banner */}
        {(installed || isStandalone) && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
            <CheckCircle className="h-6 w-6 text-green-600 shrink-0" />
            <div>
              <p className="font-semibold text-sm text-green-800">App is already installed!</p>
              <p className="text-xs text-green-600 mt-0.5">You are using the installed app. Enjoy the experience!</p>
            </div>
          </div>
        )}

        {/* Hero */}
        <div className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-6 text-white text-center">
          <div className="w-20 h-20 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <span className="text-4xl font-extrabold text-white">P</span>
          </div>
          <h2 className="text-xl font-extrabold mb-1">Pathak &amp; Sons</h2>
          <p className="text-white/80 text-sm mb-4">Home Services — Trusted, Fast, Reliable</p>

          {/* One-click install for Android if prompt is available */}
          {deferredPrompt && !installed ? (
            <Button
              onClick={handleInstallClick}
              className="bg-white text-primary font-bold hover:bg-white/90 gap-2 px-6"
            >
              <Download className="h-4 w-4" />
              Install App Now
            </Button>
          ) : (
            <div className="inline-flex items-center gap-2 bg-white/20 rounded-full px-4 py-2 text-sm font-medium">
              <Smartphone className="h-4 w-4" />
              Free — No Sign-up Required to Browse
            </div>
          )}
        </div>

        {/* Platform Tabs */}
        <div className="bg-white rounded-2xl border border-border overflow-hidden platform-steps">
          <div className="flex border-b border-border">
            {[
              { key: 'android', label: 'Android', icon: Smartphone },
              { key: 'ios', label: 'iPhone / iPad', icon: Apple },
              { key: 'desktop', label: 'Desktop', icon: Monitor },
            ].map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setPlatform(key as 'android' | 'ios' | 'desktop')}
                className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs font-semibold transition-colors ${
                  platform === key
                    ? 'bg-primary/5 text-primary border-b-2 border-primary'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-3">
            {platform === 'desktop' ? (
              <div className="text-center py-6 space-y-3">
                <Monitor className="h-12 w-12 text-muted-foreground/30 mx-auto" />
                <p className="font-semibold text-sm">Install on Desktop</p>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  In Chrome or Edge, click the install icon (
                  <span className="inline-block align-middle">
                    <Download className="h-3.5 w-3.5 inline" />
                  </span>
                  ) in the address bar, or go to Browser Menu → &quot;Install Pathak &amp; Sons&quot;.
                </p>
                {deferredPrompt && (
                  <Button onClick={handleInstallClick} className="bg-primary text-white hover:bg-primary/90 gap-2 mt-2">
                    <Download className="h-4 w-4" />
                    Install Now
                  </Button>
                )}
              </div>
            ) : (
              steps.map((step, i) => (
                <div key={i} className="flex gap-3 items-start">
                  <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-primary/10 text-primary font-extrabold text-sm shrink-0">
                    {i + 1}
                  </div>
                  <div className="flex-1 pt-0.5">
                    <p className="font-semibold text-sm text-foreground flex items-center gap-1.5">
                      <step.icon className="h-4 w-4 text-primary" />
                      {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{step.desc}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* App Features */}
        <div>
          <h3 className="font-extrabold text-sm text-foreground mb-3">Why install the app?</h3>
          <div className="grid grid-cols-2 gap-3">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="bg-white border border-border rounded-2xl p-4">
                <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <p className="font-semibold text-xs text-foreground">{label}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* What is a PWA note */}
        <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 text-xs text-blue-700 leading-relaxed">
          <p className="font-semibold mb-1">What is a PWA?</p>
          <p>
            This app is a <strong>Progressive Web App (PWA)</strong> — it installs directly from your browser like a native app, without needing the Google Play Store or Apple App Store. You get the same great experience, faster updates, and it takes less than 1 MB of space.
          </p>
        </div>

        {/* CTA */}
        <div className="flex flex-col gap-2 pb-24">
          <Button className="w-full bg-primary text-white hover:bg-primary/90 gap-2" asChild>
            <Link href="/">
              <Home className="h-4 w-4" />
              Open App
            </Link>
          </Button>
        </div>
      </div>

      {/* Sticky bottom install bar */}
      {!installed && !isStandalone && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-border shadow-2xl px-4 py-3 safe-bottom">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <span className="text-white font-extrabold text-base">P</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-foreground leading-tight">Pathak &amp; Sons App</p>
              <p className="text-xs text-muted-foreground truncate">Install free — works like a native app</p>
            </div>
            {deferredPrompt ? (
              <Button
                onClick={handleInstallClick}
                className="bg-primary text-white hover:bg-primary/90 gap-1.5 shrink-0 font-bold"
                size="sm"
              >
                <Download className="h-3.5 w-3.5" />
                Install Now
              </Button>
            ) : (
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5 shrink-0 border-primary text-primary"
                onClick={() => {
                  const el = document.querySelector('.platform-steps')
                  el?.scrollIntoView({ behavior: 'smooth' })
                }}
              >
                <Download className="h-3.5 w-3.5" />
                How to Install
              </Button>
            )}
          </div>
        </div>
      )}

      {installed && (
        <div className="fixed bottom-0 left-0 right-0 z-50 bg-green-600 px-4 py-3 text-white safe-bottom">
          <div className="max-w-lg mx-auto flex items-center gap-3">
            <CheckCircle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-semibold">App installed successfully! Open it from your home screen.</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function DownloadPage() {
  return <AppProvider><DownloadContent /></AppProvider>
}
