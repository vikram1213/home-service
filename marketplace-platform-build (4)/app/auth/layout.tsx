import { AppProvider } from '@/lib/context'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AppProvider>
      <div className="min-h-screen bg-muted flex flex-col">
        {children}
      </div>
    </AppProvider>
  )
}
