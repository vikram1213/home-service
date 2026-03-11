'use client'
import Link from 'next/link'
import { ArrowLeft, Shield } from 'lucide-react'
import AppShell from '@/components/AppShell'

export default function ProviderAgreementPage() {
  return (
    <AppShell>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>
        <div className="flex items-center gap-3 mb-2">
          <Shield className="h-7 w-7 text-primary" />
          <h1 className="text-3xl font-extrabold">Provider Agreement</h1>
        </div>
        <p className="text-muted-foreground text-sm mb-8">All service providers must read and accept this agreement before being activated.</p>
        {[
          { title: "1. Independent Contractor Status", body: "You are an independent contractor, not an employee of Pathak & Sons. You are responsible for your own taxes, insurance, and legal compliance." },
          { title: "2. Verification Requirements", body: "You must submit valid government-issued ID, address proof, and any relevant trade certificates. False documents will result in immediate and permanent account ban and may lead to legal action." },
          { title: "3. Service Standards", body: "You commit to providing professional, timely, and quality services. Customer complaints regarding negligence or misconduct will be investigated and may result in suspension." },
          { title: "4. Damage Responsibility", body: "You are fully responsible for any damages caused to customer property during service delivery. Pathak & Sons shall not be liable for any damages arising from your work." },
          { title: "5. Safety & Conduct", body: "You must maintain professional conduct at all times. Any harassment, inappropriate behavior, or safety violations will result in immediate account termination and potential legal action." },
          { title: "6. Commission & Payments", body: "Pathak & Sons charges a platform commission on each completed booking. Rates are communicated separately and may be updated with 30 days notice." },
          { title: "7. Availability Accuracy", body: "You must keep your availability status accurate. Repeated no-shows or cancellations after accepting bookings will result in rating penalties and possible suspension." },
          { title: "8. Data Usage", body: "By registering, you consent to your name, photo, rating, and service category being shown publicly on the platform." },
        ].map(s => (
          <div key={s.title} className="mb-6">
            <h2 className="font-bold text-lg mb-2">{s.title}</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">{s.body}</p>
          </div>
        ))}
        <div className="mt-10 p-4 bg-primary/5 border border-primary/20 rounded-xl">
          <p className="text-sm font-semibold text-foreground">By registering as a provider, you confirm that you have read, understood, and agree to this Provider Agreement.</p>
        </div>
      </main>
    </AppShell>
  )
}
