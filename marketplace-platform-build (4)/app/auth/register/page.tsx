'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams } from 'next/navigation'
import { Mail, User, ArrowLeft, Eye, EyeOff, Loader2, CheckCircle, KeyRound } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { AppProvider, useApp } from '@/lib/context'
import { registerUser, generateOtp, verifyOtp, getUserByEmail } from '@/lib/store'

type Step = 'details' | 'otp_verify'

function RegisterContent() {
  const { setUser } = useApp()
  const router = useRouter()
  const params = useSearchParams()
  const defaultRole = params.get('role') === 'provider' ? 'provider' : 'customer'

  const [step, setStep] = useState<Step>('details')
  const [role, setRole] = useState<'customer' | 'provider'>(defaultRole)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [otp, setOtp] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [agreed, setAgreed] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [generatedOtp, setGeneratedOtp] = useState('')

  const passwordStrength = (): { score: number; label: string; color: string } => {
    if (!password) return { score: 0, label: '', color: '' }
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    if (score <= 1) return { score, label: 'Weak', color: 'bg-red-400' }
    if (score === 2) return { score, label: 'Fair', color: 'bg-yellow-400' }
    if (score === 3) return { score, label: 'Good', color: 'bg-blue-400' }
    return { score, label: 'Strong', color: 'bg-green-400' }
  }

  const strength = passwordStrength()

  const handleSubmitDetails = async () => {
    if (!name || !email) { setError('Please fill in all required fields'); return }
    if (!password || password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (password !== confirmPassword) { setError('Passwords do not match'); return }
    if (!agreed) { setError('Please accept the terms and conditions'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 800))
      // Check if email already exists
      const existing = getUserByEmail(email)
      if (existing) throw new Error('Email already registered')
      // Send OTP
      const code = generateOtp(email, 'register')
      setGeneratedOtp(code)
      setStep('otp_verify')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Failed to send OTP')
    } finally { setLoading(false) }
  }

  const handleVerifyOtp = async () => {
    if (!otp) { setError('Please enter the OTP'); return }
    setLoading(true); setError('')
    try {
      await new Promise(r => setTimeout(r, 600))
      const valid = verifyOtp(email, otp, 'register')
      if (!valid) throw new Error('Invalid or expired OTP')
      const user = registerUser({ name, email, phone, password, role })
      setUser(user)
      if (role === 'provider') router.push('/provider/setup')
      else router.push('/dashboard')
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'OTP verification failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-4 py-8">
      <div className="w-full max-w-sm">
        <Link href="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>

        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-3 shadow-lg">
            <span className="text-white font-extrabold text-xl">P</span>
          </div>
          <h1 className="text-2xl font-extrabold text-foreground">Create Account</h1>
          <p className="text-muted-foreground text-sm mt-1">Join Pathak & Sons today</p>
        </div>

        <div className="bg-white rounded-2xl border border-border p-6 shadow-sm">
          {step === 'details' && (
            <>
              {/* Role Toggle */}
              <div className="flex gap-1 bg-muted p-1 rounded-xl mb-6">
                <button
                  onClick={() => setRole('customer')}
                  className={`flex-1 text-xs font-medium py-2 rounded-lg transition-all ${role === 'customer' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
                >
                  I'm a Customer
                </button>
                <button
                  onClick={() => setRole('provider')}
                  className={`flex-1 text-xs font-medium py-2 rounded-lg transition-all ${role === 'provider' ? 'bg-white text-foreground shadow-sm' : 'text-muted-foreground'}`}
                >
                  I'm a Provider
                </button>
              </div>

              {role === 'provider' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 text-xs text-amber-800">
                  <p className="font-semibold">Provider Registration</p>
                  <p className="mt-0.5">After registration you will need to upload verification documents. Account will be reviewed before activation.</p>
                </div>
              )}

              {error && (
                <div className="bg-destructive/10 text-destructive text-xs rounded-lg p-3 mb-4 border border-destructive/20">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Your full name"
                      className="pl-9 text-sm"
                      value={name}
                      onChange={e => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      className="pl-9 text-sm"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Phone (Optional)</Label>
                  <Input
                    type="tel"
                    placeholder="+91 98765 43210"
                    className="text-sm"
                    value={phone}
                    onChange={e => setPhone(e.target.value)}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Password</Label>
                  <div className="relative">
                    <Input
                      type={showPw ? 'text' : 'password'}
                      placeholder="Create a strong password"
                      className="pr-9 text-sm"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                    />
                    <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  {password && (
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex gap-1 flex-1">
                        {[1, 2, 3, 4].map(i => (
                          <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i <= strength.score ? strength.color : 'bg-muted'}`} />
                        ))}
                      </div>
                      <span className="text-[10px] text-muted-foreground">{strength.label}</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label className="text-xs font-medium">Confirm Password</Label>
                  <div className="relative">
                    <Input
                      type="password"
                      placeholder="Repeat password"
                      className="pr-9 text-sm"
                      value={confirmPassword}
                      onChange={e => setConfirmPassword(e.target.value)}
                    />
                    {confirmPassword && password === confirmPassword && (
                      <CheckCircle className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-green-500" />
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Checkbox
                    id="terms"
                    checked={agreed}
                    onCheckedChange={v => setAgreed(v === true)}
                    className="mt-0.5"
                  />
                  <label htmlFor="terms" className="text-xs text-muted-foreground cursor-pointer leading-relaxed">
                    I agree to the{' '}
                    <Link href="/legal/terms" className="text-primary hover:underline">Terms & Conditions</Link>
                    {' '}and{' '}
                    <Link href="/legal/privacy" className="text-primary hover:underline">Privacy Policy</Link>
                    {role === 'provider' && (
                      <span>{' '}and the{' '}
                        <Link href="/legal/provider-agreement" className="text-primary hover:underline">Provider Agreement</Link>
                      </span>
                    )}
                  </label>
                </div>

                <Button
                  className="w-full bg-primary text-white hover:bg-primary/90"
                  onClick={handleSubmitDetails}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                  {role === 'provider' ? 'Create Provider Account' : 'Create Account'}
                </Button>
              </div>
            </>
          )}

          {step === 'otp_verify' && (
            <>
              <div className="bg-blue-50 text-blue-700 text-xs rounded-lg p-3 border border-blue-200 mb-4">
                <p className="font-medium">OTP sent to {email}</p>
                <p className="mt-0.5 opacity-75">Valid for 10 minutes</p>
                {generatedOtp && <p className="mt-1 font-mono font-bold text-blue-900">Dev OTP: {generatedOtp}</p>}
              </div>

              {error && (
                <div className="bg-destructive/10 text-destructive text-xs rounded-lg p-3 mb-4 border border-destructive/20">
                  {error}
                </div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="otp-input" className="text-xs font-medium">Enter OTP</Label>
                  <Input
                    id="otp-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="6-digit OTP"
                    className="text-sm text-center tracking-widest font-mono text-lg"
                    maxLength={6}
                    value={otp}
                    onChange={e => setOtp(e.target.value.replace(/\D/g, ''))}
                    onKeyDown={e => e.key === 'Enter' && handleVerifyOtp()}
                  />
                </div>
                <Button
                  className="w-full bg-primary text-white hover:bg-primary/90"
                  onClick={handleVerifyOtp}
                  disabled={loading}
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <KeyRound className="h-4 w-4 mr-2" />}
                  Verify & Register
                </Button>
                <button
                  onClick={() => { setStep('details'); setOtp(''); setError('') }}
                  className="w-full text-xs text-muted-foreground hover:text-foreground underline"
                >
                  Change email or resend OTP
                </button>
              </div>
            </>
          )}
        </div>

        <p className="text-center text-sm text-muted-foreground mt-4">
          Already have an account?{' '}
          <Link href="/auth/login" className="text-primary font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  )
}

export default function RegisterPage() {
  return <AppProvider><RegisterContent /></AppProvider>
}
