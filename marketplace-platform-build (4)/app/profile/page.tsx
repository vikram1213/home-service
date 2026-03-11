'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  User, Mail, Phone, MapPin, Shield, LogOut, ChevronRight,
  Bell, Lock, HelpCircle, Star, Briefcase, CalendarDays,
  Edit2, Camera, Loader2, CheckCircle, ExternalLink,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Switch } from '@/components/ui/switch'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import { AppProvider, useApp } from '@/lib/context'
import {
  getBookingsByCustomer, getProviderByUserId, formatDate,
} from '@/lib/store'

function ProfileContent() {
  const { user, logout, isLoading } = useApp()
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [saved, setSaved] = useState(false)
  const [bookingCount, setBookingCount] = useState(0)

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (user) {
      setName(user.name)
      setPhone(user.phone || '')
      setBookingCount(getBookingsByCustomer(user.id).filter(b => b.status === 'completed').length)
    }
  }, [user, isLoading, router])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
  if (!user) return null

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const provider = user.role === 'provider' ? getProviderByUserId(user.id) : null

  const handleSave = () => {
    // In real app: update user via API
    setSaved(true)
    setEditing(false)
    setTimeout(() => setSaved(false), 3000)
  }

  const handleLogout = () => {
    logout()
    router.push('/')
  }

  const menuSections = [
    {
      title: 'Account',
      items: [
        { icon: Bell, label: 'Notifications', href: null },
        { icon: Lock, label: 'Change Password', href: null },
        { icon: Shield, label: 'Privacy Settings', href: null },
      ]
    },
    {
      title: 'Support',
      items: [
        { icon: HelpCircle, label: 'Help & Support', href: null },
        { icon: ExternalLink, label: 'Terms & Conditions', href: '/legal/terms' },
        { icon: ExternalLink, label: 'Privacy Policy', href: '/legal/privacy' },
        ...(user.role === 'provider' ? [{ icon: ExternalLink, label: 'Provider Agreement', href: '/legal/provider-agreement' }] : []),
      ]
    },
    {
      title: 'Safety',
      items: [
        { icon: Shield, label: 'Report a Problem', href: '/report' },
        { icon: Phone, label: 'Emergency Contact', href: null },
      ]
    }
  ]

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-6">
        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 flex items-center gap-2 text-green-700 text-sm">
            <CheckCircle className="h-4 w-4" /> Profile updated successfully
          </div>
        )}

        {/* Profile Header */}
        <div className="bg-white rounded-2xl border border-border p-5 mb-5 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="relative">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user.avatar} />
                <AvatarFallback className="bg-primary text-white font-bold text-xl">{initials}</AvatarFallback>
              </Avatar>
              <button className="absolute -bottom-1 -right-1 w-6 h-6 bg-primary rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                <Camera className="h-3 w-3 text-white" />
              </button>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h1 className="font-extrabold text-lg truncate">{user.name}</h1>
                <Button variant="ghost" size="sm" className="text-primary gap-1 text-xs" onClick={() => setEditing(!editing)}>
                  <Edit2 className="h-3.5 w-3.5" /> {editing ? 'Cancel' : 'Edit'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">{user.email}</p>
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                <Badge className="text-xs capitalize bg-primary/10 text-primary border-primary/20">{user.role}</Badge>
                <Badge className={`text-xs ${user.status === 'active' ? 'bg-green-100 text-green-700 border-green-200' : 'bg-red-100 text-red-700'}`}>
                  {user.status}
                </Badge>
                {user.role === 'provider' && provider && (
                  <Badge className={`text-xs ${
                    provider.status === 'approved' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                    'bg-yellow-100 text-yellow-700 border-yellow-200'
                  }`}>
                    {provider.status === 'approved' ? 'Verified Provider' : 'Pending Verification'}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Edit Form */}
          {editing && (
            <div className="mt-5 pt-5 border-t border-border space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Full Name</Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 text-sm" value={name} onChange={e => setName(e.target.value)} />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Phone Number</Label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input className="pl-9 text-sm" type="tel" placeholder="+91 9876543210" value={phone} onChange={e => setPhone(e.target.value)} />
                </div>
              </div>
              <Button size="sm" className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleSave}>Save Changes</Button>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-5">
          {[
            { icon: CalendarDays, label: 'Bookings', value: bookingCount, color: 'text-primary' },
            { icon: Star, label: 'Member Since', value: formatDate(user.createdAt).split(' ').slice(1).join(' '), color: 'text-yellow-600' },
            { icon: Shield, label: 'Account', value: 'Secure', color: 'text-green-600' },
          ].map(stat => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="bg-white rounded-2xl border border-border p-3 text-center shadow-sm">
                <Icon className={`h-5 w-5 mx-auto mb-1 ${stat.color}`} />
                <div className={`text-sm font-bold ${stat.color}`}>{stat.value}</div>
                <div className="text-[10px] text-muted-foreground">{stat.label}</div>
              </div>
            )
          })}
        </div>

        {/* Provider Quick Actions */}
        {user.role === 'provider' && (
          <div className="bg-secondary text-white rounded-2xl p-4 mb-5 flex items-center justify-between">
            <div>
              <p className="font-semibold text-sm">Provider Dashboard</p>
              <p className="text-xs text-white/60 mt-0.5">Manage bookings, documents & availability</p>
            </div>
            <Button size="sm" className="bg-primary text-white hover:bg-primary/90 shrink-0" asChild>
              <Link href="/provider/dashboard">Open <ChevronRight className="h-3.5 w-3.5 ml-1" /></Link>
            </Button>
          </div>
        )}

        {/* Menu Sections */}
        {menuSections.map(section => (
          <div key={section.title} className="bg-white rounded-2xl border border-border mb-4 overflow-hidden shadow-sm">
            <div className="px-4 py-2.5 border-b border-border bg-muted/50">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{section.title}</p>
            </div>
            {section.items.map((item, i) => {
              const Icon = item.icon
              const content = (
                <div className={`flex items-center gap-3 px-4 py-3.5 hover:bg-muted/30 transition-colors ${i < section.items.length - 1 ? 'border-b border-border' : ''}`}>
                  <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <span className="text-sm font-medium flex-1">{item.label}</span>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              )
              return item.href ? (
                <Link key={item.label} href={item.href}>{content}</Link>
              ) : (
                <button key={item.label} className="w-full text-left">{content}</button>
              )
            })}
          </div>
        ))}

        {/* Logout */}
        <Button
          variant="outline"
          className="w-full border-destructive/30 text-destructive hover:bg-destructive/5 gap-2"
          onClick={handleLogout}
        >
          <LogOut className="h-4 w-4" /> Sign Out
        </Button>

        <p className="text-center text-xs text-muted-foreground mt-4">
          Services by Pathak & Sons v1.0 · Made in India
        </p>
      </main>
      <BottomNav />
    </div>
  )
}

export default function ProfilePage() {
  return <AppProvider><ProfileContent /></AppProvider>
}
