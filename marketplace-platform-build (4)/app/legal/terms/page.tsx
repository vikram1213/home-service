'use client'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { AppProvider } from '@/lib/context'
import AppShell from '@/components/AppShell'

export default function TermsPage() {
  return (
    <AppShell>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <h1 className="text-3xl font-extrabold mb-2">Terms & Conditions</h1>
        <p className="text-muted-foreground text-sm mb-8">Last updated: January 2025</p>
        {[
          { title: "1. Acceptance of Terms", body: "By using Services by Pathak & Sons, you agree to these terms. If you do not agree, please do not use our platform." },
          { title: "2. Services", body: "We connect customers with independent service providers. We are a platform intermediary and do not directly provide home services." },
          { title: "3. Provider Responsibility", body: "Service providers are independent contractors. They accept full responsibility for the quality, safety, and legality of services rendered. Pathak & Sons verifies identity and documents but does not guarantee workmanship." },
          { title: "4. Customer Obligations", body: "Customers must provide accurate address and contact information. False bookings or abuse of the platform will result in account suspension." },
          { title: "5. Payments", body: "All payments are processed securely through the platform. Cash payments to providers are discouraged. Pricing includes dynamic demand-based multipliers." },
          { title: "6. Cancellations", body: "Bookings may be cancelled up to 2 hours before the scheduled time without charge. Late cancellations may incur fees." },
          { title: "7. Disputes", body: "All disputes between customers and providers must first be reported through the complaint system. We will mediate in good faith." },
          { title: "8. Privacy", body: "Your data is handled per our Privacy Policy. We do not sell personal information to third parties." },
          { title: "9. Modifications", body: "We reserve the right to modify these terms. Continued use after changes constitutes acceptance." },
          { title: "10. Governing Law", body: "These terms are governed by the laws of the Republic of India. Disputes will be resolved in courts of New Delhi." },
        ].map(s => (
          <div key={s.title} className="mb-6">
            <h2 className="font-bold text-lg mb-2">{s.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
          </div>
        ))}
        <div className="mt-10 p-4 bg-muted rounded-xl text-xs text-muted-foreground">
          For questions, contact us at: <a href="mailto:legal@pathaksons.com" className="text-primary">legal@pathaksons.com</a>
        </div>
      </main>
    </AppShell>
  )
}
