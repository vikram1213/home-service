'use client'

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react'
import type { User, Notification } from './types'
import {
  getCurrentUser, setCurrentUser, logout as storeLogout, initStore,
  getNotifications, markNotificationRead, markAllNotificationsRead,
} from './store'

interface AppContextType {
  user: User | null
  setUser: (user: User | null) => void
  login: (user: User) => void
  logout: () => void
  notifications: Notification[]
  unreadCount: number
  markRead: (id: string) => void
  markAllRead: () => void
  refreshNotifications: () => void
  isLoading: boolean
}

const AppContext = createContext<AppContextType | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initStore()
    const u = getCurrentUser()
    setUserState(u)
    if (u) setNotifications(getNotifications(u.id))
    setIsLoading(false)
  }, [])

  const setUser = useCallback((u: User | null) => {
    setUserState(u)
    setCurrentUser(u)
    if (u) setNotifications(getNotifications(u.id))
    else setNotifications([])
  }, [])

  const login = useCallback((u: User) => {
    setCurrentUser(u)
    setUserState(u)
    setNotifications(getNotifications(u.id))
  }, [])

  const logout = useCallback(() => {
    storeLogout()
    setUserState(null)
    setCurrentUser(null)
    setNotifications([])
  }, [])

  const refreshNotifications = useCallback(() => {
    if (user) setNotifications(getNotifications(user.id))
  }, [user])

  const markRead = useCallback((id: string) => {
    markNotificationRead(id)
    refreshNotifications()
  }, [refreshNotifications])

  const markAllRead = useCallback(() => {
    if (user) {
      markAllNotificationsRead(user.id)
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }
  }, [user])

  const unreadCount = notifications.filter(n => !n.read).length

  return (
    <AppContext.Provider value={{ user, setUser, login, logout, notifications, unreadCount, markRead, markAllRead, refreshNotifications, isLoading }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be inside AppProvider')
  return ctx
}
