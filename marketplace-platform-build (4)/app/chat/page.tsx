'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Send, Loader2, MessageSquare,
  Phone, Video, MoreVertical, CheckCheck, Check,
  AlertCircle, Shield,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { AppProvider, useApp } from '@/lib/context'
import {
  getMessages, sendMessage, getBookings, getProviderById,
  formatTime,
} from '@/lib/store'
import type { Message, Booking, Provider } from '@/lib/types'

const QUICK_REPLIES = [
  'I am on my way',
  'I have arrived',
  'Job is complete',
  'Will be there in 10 minutes',
  'Please confirm your address',
  'Payment received, thank you!',
]

function ChatContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const params = useSearchParams()
  const bookingId = params.get('bookingId') || ''
  const providerId = params.get('providerId') || ''
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const [booking, setBooking] = useState<Booking | null>(null)
  const [provider, setProvider] = useState<Provider | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)

  // Simulate real-time polling (replace with Socket.io in production)
  useEffect(() => {
    if (!user || !bookingId) return
    const load = () => {
      const msgs = getMessages(bookingId)
      setMessages(msgs)
    }
    load()
    const interval = setInterval(load, 2000) // poll every 2s
    return () => clearInterval(interval)
  }, [user, bookingId])

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (user && bookingId) {
      const allBookings = getBookings()
      const b = allBookings.find(b => b.id === bookingId)
      setBooking(b || null)
    }
    if (providerId) {
      setProvider(getProviderById(providerId))
    }
  }, [user, isLoading, bookingId, providerId, router])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (msgText = text) => {
    if (!msgText.trim() || !user || !bookingId) return
    setSending(true)
    sendMessage({
      bookingId,
      senderId: user.id,
      senderName: user.name,
      senderRole: user.role,
      text: msgText.trim(),
    })
    setText('')
    // Simulate provider auto-reply for demo
    if (user.role === 'customer' && Math.random() > 0.5) {
      setTimeout(() => {
        const providerReplies = ['Got it, will be there on time', 'Understood, see you soon', 'Sure, no problem!', 'On my way!']
        sendMessage({
          bookingId,
          senderId: booking?.providerId || 'provider',
          senderName: booking?.providerName || 'Provider',
          senderRole: 'provider',
          text: providerReplies[Math.floor(Math.random() * providerReplies.length)],
        })
      }, 1500)
    }
    setSending(false)
  }

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
  if (!user) return null

  const chatPartnerName = user.role === 'customer' ? (booking?.providerName || provider?.name || 'Provider') : (booking?.customerName || 'Customer')
  const initials = chatPartnerName.charAt(0).toUpperCase()

  return (
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b border-border px-4 py-3 flex items-center gap-3 safe-top shadow-sm">
        <Button variant="ghost" size="icon" onClick={() => router.back()} className="-ml-2">
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <Avatar className="h-10 w-10">
          <AvatarFallback className="bg-primary/10 text-primary font-bold">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm truncate">{chatPartnerName}</p>
          {booking && (
            <p className="text-xs text-muted-foreground">{booking.categoryName} · <span className="text-green-600">Active Booking</span></p>
          )}
        </div>
        <div className="flex items-center gap-1">
          {booking?.customerPhone && (
            <Button variant="ghost" size="icon" asChild>
              <a href={`tel:${booking.customerPhone}`}><Phone className="h-4 w-4" /></a>
            </Button>
          )}
        </div>
      </div>

      {/* Safety Notice */}
      <div className="bg-blue-50 border-b border-blue-100 px-4 py-2 flex items-center gap-2">
        <Shield className="h-3.5 w-3.5 text-blue-500 shrink-0" />
        <p className="text-[10px] text-blue-700">For your safety, keep all communication and payment within the platform</p>
      </div>

      {/* No Booking Warning */}
      {!bookingId && (
        <div className="flex-1 flex flex-col items-center justify-center p-8 gap-4">
          <MessageSquare className="h-16 w-16 text-muted-foreground/20" />
          <p className="text-muted-foreground text-center">Start a conversation by booking a service first</p>
          <Button asChild className="bg-primary text-white"><Link href="/services">Browse Services</Link></Button>
        </div>
      )}

      {/* Messages */}
      {bookingId && (
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
          {/* Booking Info Banner */}
          {booking && (
            <div className="bg-muted/60 rounded-2xl p-3 text-center mx-auto max-w-sm">
              <p className="text-xs font-semibold text-foreground">{booking.categoryName} Booking</p>
              <p className="text-[10px] text-muted-foreground mt-0.5">{new Date(booking.scheduledAt).toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric' })}</p>
              <Badge className={`mt-1 text-[10px] ${
                booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
                booking.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                booking.status === 'completed' ? 'bg-green-100 text-green-700' :
                'bg-yellow-100 text-yellow-700'
              }`}>
                {booking.status.replace('_', ' ')}
              </Badge>
            </div>
          )}

          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <MessageSquare className="h-12 w-12 text-muted-foreground/20" />
              <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
            </div>
          ) : (
            messages.map(msg => {
              const isMe = msg.senderId === user.id
              return (
                <div key={msg.id} className={`flex items-end gap-2 ${isMe ? 'flex-row-reverse' : 'flex-row'}`}>
                  {!isMe && (
                    <Avatar className="h-7 w-7 shrink-0 mb-1">
                      <AvatarFallback className="bg-secondary text-white text-xs">{msg.senderName.charAt(0)}</AvatarFallback>
                    </Avatar>
                  )}
                  <div className={`max-w-[75%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                      isMe
                        ? 'bg-primary text-white rounded-br-sm'
                        : 'bg-white border border-border text-foreground rounded-bl-sm'
                    }`}>
                      {msg.text}
                    </div>
                    <div className={`flex items-center gap-1 mt-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                      <span className="text-[10px] text-muted-foreground">{formatTime(msg.sentAt)}</span>
                      {isMe && <CheckCheck className="h-3 w-3 text-muted-foreground" />}
                    </div>
                  </div>
                </div>
              )
            })
          )}
          <div ref={messagesEndRef} />
        </div>
      )}

      {/* Quick Replies */}
      {bookingId && (
        <div className="px-4 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {QUICK_REPLIES.map(reply => (
              <button
                key={reply}
                onClick={() => handleSend(reply)}
                className="shrink-0 px-3 py-1.5 bg-muted rounded-full text-xs text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors whitespace-nowrap"
              >
                {reply}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      {bookingId && (
        <div className="bg-white border-t border-border px-4 py-3 safe-bottom">
          <div className="flex items-center gap-2">
            <Input
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-full text-sm bg-muted border-0 focus-visible:ring-1"
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && handleSend()}
            />
            <Button
              size="icon"
              className="rounded-full bg-primary text-white hover:bg-primary/90 shrink-0 h-10 w-10"
              onClick={() => handleSend()}
              disabled={!text.trim() || sending}
            >
              {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function ChatPage() {
  return <AppProvider><ChatContent /></AppProvider>
}
