'use client'

import { Bell, X, CheckCheck } from 'lucide-react'
import { useApp } from '@/lib/context'
import { Button } from '@/components/ui/button'
import { formatDate } from '@/lib/store'

interface Props { onClose: () => void }

export default function NotificationsPanel({ onClose }: Props) {
  const { notifications, markRead, markAllRead, unreadCount } = useApp()

  const typeColors: Record<string, string> = {
    booking: 'bg-blue-500',
    chat: 'bg-green-500',
    system: 'bg-orange-500',
    promo: 'bg-purple-500',
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between px-5 py-4 border-b">
        <div>
          <h2 className="font-bold text-lg">Notifications</h2>
          {unreadCount > 0 && (
            <p className="text-xs text-muted-foreground">{unreadCount} unread</p>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground py-16">
            <Bell className="h-12 w-12 opacity-20" />
            <p className="text-sm">No notifications yet</p>
          </div>
        ) : (
          <div className="divide-y">
            {notifications
              .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
              .map(n => (
                <div
                  key={n.id}
                  className={`px-5 py-4 cursor-pointer transition-colors ${!n.read ? 'bg-primary/5' : 'hover:bg-muted/50'}`}
                  onClick={() => markRead(n.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${typeColors[n.type] || 'bg-gray-400'}`} />
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${!n.read ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {n.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{n.body}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDate(n.createdAt)}</p>
                    </div>
                    {!n.read && (
                      <div className="w-2 h-2 rounded-full bg-primary shrink-0 mt-1.5" />
                    )}
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {notifications.length > 0 && (
        <div className="border-t p-3">
          <Button variant="ghost" size="sm" className="w-full text-xs text-muted-foreground gap-1" onClick={markAllRead}>
            <CheckCheck className="h-3 w-3" /> Mark all as read
          </Button>
        </div>
      )}
    </div>
  )
}
