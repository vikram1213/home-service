'use client'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import AppShell from '@/components/AppShell'

export default function PrivacyPage() {
  return (
    <AppShell>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <h1 className="text-3xl font-extrabold mb-2">Privacy Policy</h1>
        <p className="text-muted-foreground text-sm mb-8">Last updated: January 2025</p>
        {[
          { title: "Information We Collect", body: "We collect your name, email, phone number, and location when you register or use our services. For providers, we also collect identity and address documents." },
          { title: "How We Use Your Information", body: "Your information is used to facilitate service bookings, verify provider identities, process payments, and improve our platform experience." },
          { title: "Location Data", body: "We collect location data to match you with nearby providers and to enable live tracking. You can disable location permissions in your device settings, though some features may not work." },
          { title: "Data Sharing", body: "We share your contact information with the service provider for your specific booking. We do not sell personal data to advertisers or third parties." },
          { title: "Data Security", body: "All data is encrypted in transit and at rest. We follow industry best practices for data security. Passwords are hashed using bcrypt." },
          { title: "Data Retention", body: "We retain your data for as long as your account is active, plus 3 years for legal compliance. You may request deletion at any time." },
          { title: "Your Rights", body: "You have the right to access, correct, or delete your personal data. Contact privacy@pathaksons.com for any data requests." },
        ].map(s => (
          <div key={s.title} className="mb-6">
            <h2 className="font-bold text-lg mb-2">{s.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
          </div>
        ))}
        <div className="mt-10 p-4 bg-muted rounded-xl text-xs text-muted-foreground">
          For privacy inquiries: <a href="mailto:privacy@pathaksons.com" className="text-primary">privacy@pathaksons.com</a>
        </div>
      </main>
    </AppShell>
  )
}
