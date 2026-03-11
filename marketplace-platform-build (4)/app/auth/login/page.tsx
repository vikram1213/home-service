'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Mail, Lock, ArrowLeft, Eye, EyeOff, KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AppProvider, useApp } from '@/lib/context'
import { loginWithEmail, generateOtp, verifyOtp } from '@/lib/store'

type Mode = 'password' | 'otp_request' | 'otp_verify'

function LoginContent() {
  const { login } = useApp()
  const router = useRouter()
  const [mode, setMode] = useState<Mode>('password')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')

  const redirectByRole = (role: string) => {
    if (role === 'admin') router.push('/admin')
    else if (role === 'provider') router.push('/provider/dashboard')
    else router.push('/dashboard')
  }

  const handlePasswordLogin = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 600))
      const user = loginWithEmail(email, password)
      login(user)
      redirectByRole(user.role)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Login failed')
    } finally { setLoading(false) }
  }

  const handleSendOtp = async () => {
    if (!email) { setError('Please enter your email'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 800))
      const code = generateOtp(email)
      setGeneratedOtp(code)
      setMode('otp_verify')
    } catch {
      setError('Failed to send OTP')
    } finally { setLoading(false) }
  }

  const handleVerifyOtp = async () => {
    if (!otp) { setError('Please enter the OTP'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 600))
      const valid = verifyOtp(email, otp)
      if (!valid) throw new Error('Invalid or expired OTP')
      const user = loginWithEmail(email, '')
      login(user)
      redirectByRole(user.role)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'OTP verification failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8 bg-background">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-white font-extrabold text-xl">P</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">Welcome back</h1>
          <p className="text-muted-foreground text-sm mt-1">Sign in to your account</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          {/* Mode Toggle */}
          <div className="flex gap-1 bg-muted p-1 rounded-xl mb-6">
            <button
              onClick={() => { setMode('password'); setError('') }}
              className={`flex-1 text-xs font-medium py-2 rounded-lg transition-all ${mode === 'password' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              Password
            </button>
            <button
              onClick={() => { setMode('otp_request'); setError(''); setGeneratedOtp('') }}
              className={`flex-1 text-xs font-medium py-2 rounded-lg transition-all ${mode !== 'password' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
            >
              OTP Login
            </button>
          </div>

          {error && (
            <div className="bg-destructive/10 text-destructive text-xs rounded-lg p-3 mb-4 border border-destructive/20">
              {error}
            </div>
          )}

          {mode === 'password' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-medium">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="email" type="email" placeholder="you@example.com" className="pl-9 text-sm" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handlePasswordLogin()} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs font-medium">Password</Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="password" type={showPw ? 'text' : 'password'} placeholder="Your password" className="pl-9 pr-9 text-sm" value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handlePasswordLogin()} />
                  <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                    {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handlePasswordLogin} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Sign In
              </Button>
            </div>
          )}

          {mode === 'otp_request' && (
            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="otp-email" className="text-xs font-medium">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input id="otp-email" type="email" placeholder="you@example.com" className="pl-9 text-sm" value={email} onChange={e => setEmail(e.target.value)} />
                </div>
              </div>
              <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleSendOtp} disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <KeyRound className="h-4 w-4 mr-2" />}
                Send OTP
              </Button>
            </div>
          )}

          {mode === 'otp_verify' && (
            <div className="space-y-4">
              <div className="bg-blue-50 text-blue-700 text-xs rounded-lg p-3 border border-blue-200">
                <p className="font-medium">OTP sent to {email}</p>
                <p className="mt-0.5 opacity-75">Valid for 5 minutes</p>
                {generatedOtp && <p className="mt-1 font-mono font-bold text-blue-900">OTP: {generatedOtp}</p>}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="otp-input" className="text-xs font-medium">Enter OTP</Label>
                <Input id="otp-input" type="text" inputMode="numeric" placeholder="6-digit OTP" className="text-sm text-center tracking-widest font-mono text-lg" maxLength={6} value={otp} onChange={e => setOtp(e.target.value.replace(/\D/g, ''))} onKeyDown={e => e.key === 'Enter' && handleVerifyOtp()} />
              </div>
              <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleVerifyOtp} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin mr-2" />}
                Verify & Login
              </Button>
              <button onClick={() => { setMode('otp_request'); setOtp('') }} className="w-full text-xs text-muted-foreground hover:text-foreground underline">
                Change email or resend OTP
              </button>
            </div>
          )}


        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          No account?{' '}
          <Link href="/auth/register" className="text-primary font-semibold hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return <AppProvider><LoginContent /></AppProvider>
}
