'use client'

import type {
  User, Provider, Booking, Review, Message,
  Notification, Report, Complaint, ServiceCategory, AdminStats, OTPSession
} from './types'

// ─── Service Categories ───────────────────────────────────────

export const SERVICE_CATEGORIES: ServiceCategory[] = [
  { id: 'electrician',  name: 'Electrician',    icon: 'Zap',         description: 'Wiring, repairs, installations', basePrice: 299,  unit: 'visit', color: '#f59e0b' },
  { id: 'plumber',      name: 'Plumber',         icon: 'Droplets',    description: 'Pipe repairs, fittings, leaks',   basePrice: 349,  unit: 'visit', color: '#3b82f6' },
  { id: 'driver',       name: 'Driver',          icon: 'Car',         description: 'Personal & commercial driving',   basePrice: 499,  unit: 'day',   color: '#8b5cf6' },
  { id: 'cook',         name: 'Cook / Chef',     icon: 'ChefHat',     description: 'Home cooking, catering',          basePrice: 399,  unit: 'visit', color: '#ec4899' },
  { id: 'cleaner',      name: 'Home Cleaner',    icon: 'Sparkles',    description: 'Deep cleaning, regular service',  basePrice: 249,  unit: 'visit', color: '#10b981' },
  { id: 'security',     name: 'Security Guard',  icon: 'Shield',      description: 'Home & office security',          basePrice: 799,  unit: 'day',   color: '#6366f1' },
  { id: 'repair',       name: 'Home Repair',     icon: 'Wrench',      description: 'Furniture, appliances, general',  basePrice: 299,  unit: 'visit', color: '#f97316' },
  { id: 'painter',      name: 'Painter',         icon: 'Paintbrush',  description: 'Interior & exterior painting',    basePrice: 599,  unit: 'day',   color: '#06b6d4' },
  { id: 'carpenter',    name: 'Carpenter',       icon: 'Hammer',      description: 'Furniture, doors, windows',       basePrice: 449,  unit: 'visit', color: '#a16207' },
  { id: 'pest_control', name: 'Pest Control',    icon: 'Bug',         description: 'Termites, cockroach, rodents',    basePrice: 699,  unit: 'visit', color: '#dc2626' },
]

// ─── Seed Data ────────────────────────────────────────────────

const SAMPLE_PROVIDERS: Provider[] = [
  {
    id: 'p1', userId: 'u2', name: 'Ramesh Kumar', email: 'ramesh@example.com', phone: '9876543210',
    category: 'Electrician', categoryId: 'electrician',
    bio: '10+ years experience. Certified electrician for residential and commercial work.',
    location: { lat: 28.6139, lng: 77.2090, address: 'Connaught Place, New Delhi' },
    serviceRadius: 15, rating: 4.8, reviewCount: 142, completedJobs: 210,
    status: 'approved', isAvailable: true,
    documents: [
      { id: 'd1', type: 'id_proof', label: 'Aadhaar Card', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-01-10T10:00:00Z' },
      { id: 'd2', type: 'address_proof', label: 'Utility Bill', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-01-10T10:05:00Z' },
    ],
    portfolio: [
      { id: 'po1', type: 'photo', url: 'https://placehold.co/400x300?text=Electrical+wiring+work+residential+panel', caption: 'Panel installation', uploadedAt: '2024-02-01T00:00:00Z' },
      { id: 'po2', type: 'photo', url: 'https://placehold.co/400x300?text=Modern+light+fixture+ceiling+installation', caption: 'Light fixtures', uploadedAt: '2024-02-05T00:00:00Z' },
    ],
    joinedAt: '2024-01-10T00:00:00Z', responseTime: 8,
    priceMultiplier: 1.0, flagged: false,
    skills: ['Wiring', 'Switchboard', 'Inverter Setup', 'CCTV'], languages: ['Hindi', 'English'],
  },
  {
    id: 'p2', userId: 'u3', name: 'Suresh Patel', email: 'suresh@example.com', phone: '9765432109',
    category: 'Plumber', categoryId: 'plumber',
    bio: 'Expert plumber. Fast response, guaranteed work.',
    location: { lat: 28.6280, lng: 77.2190, address: 'Karol Bagh, New Delhi' },
    serviceRadius: 10, rating: 4.6, reviewCount: 98, completedJobs: 155,
    status: 'approved', isAvailable: true,
    documents: [
      { id: 'd3', type: 'id_proof', label: 'Voter ID', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-01-15T10:00:00Z' },
    ],
    portfolio: [
      { id: 'po3', type: 'photo', url: 'https://placehold.co/400x300?text=Bathroom+pipe+repair+modern+plumbing', caption: 'Pipe repair', uploadedAt: '2024-02-10T00:00:00Z' },
    ],
    joinedAt: '2024-01-15T00:00:00Z', responseTime: 12,
    priceMultiplier: 1.0, flagged: false,
    skills: ['Pipe Fitting', 'Leak Repair', 'Water Heater', 'Drainage'], languages: ['Hindi'],
  },
  {
    id: 'p3', userId: 'u4', name: 'Priya Sharma', email: 'priya@example.com', phone: '9654321098',
    category: 'Cook / Chef', categoryId: 'cook',
    bio: 'Home chef specializing in North Indian, South Indian, and Chinese cuisines.',
    location: { lat: 28.5950, lng: 77.2100, address: 'Lajpat Nagar, New Delhi' },
    serviceRadius: 8, rating: 4.9, reviewCount: 201, completedJobs: 340,
    status: 'approved', isAvailable: false,
    documents: [
      { id: 'd4', type: 'id_proof', label: 'Pan Card', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-01-20T10:00:00Z' },
    ],
    portfolio: [
      { id: 'po4', type: 'photo', url: 'https://placehold.co/400x300?text=Delicious+home+cooked+Indian+meal+spread', caption: 'Indian feast', uploadedAt: '2024-02-15T00:00:00Z' },
    ],
    joinedAt: '2024-01-20T00:00:00Z', responseTime: 5,
    priceMultiplier: 1.2, flagged: false,
    skills: ['North Indian', 'South Indian', 'Chinese', 'Baking'], languages: ['Hindi', 'English'],
  },
  {
    id: 'p4', userId: 'u5', name: 'Mohan Singh', email: 'mohan@example.com', phone: '9543210987',
    category: 'Home Cleaner', categoryId: 'cleaner',
    bio: 'Professional cleaning service. Eco-friendly products.',
    location: { lat: 28.6350, lng: 77.2250, address: 'Rohini, New Delhi' },
    serviceRadius: 12, rating: 4.5, reviewCount: 76, completedJobs: 120,
    status: 'pending_approval', isAvailable: false,
    documents: [
      { id: 'd5', type: 'id_proof', label: 'Driving License', url: '/placeholder.svg', status: 'pending', uploadedAt: '2024-03-01T10:00:00Z' },
      { id: 'd6', type: 'address_proof', label: 'Rent Agreement', url: '/placeholder.svg', status: 'pending', uploadedAt: '2024-03-01T10:05:00Z' },
    ],
    portfolio: [],
    joinedAt: '2024-03-01T00:00:00Z', responseTime: 20,
    priceMultiplier: 0.9, flagged: false,
    skills: ['Deep Cleaning', 'Kitchen Cleaning', 'Bathroom', 'Laundry'], languages: ['Hindi', 'Punjabi'],
  },
  {
    id: 'p5', userId: 'u6', name: 'Amit Verma', email: 'amit@example.com', phone: '9432109876',
    category: 'Electrician', categoryId: 'electrician',
    bio: 'Certified electrician. Available 24/7 for emergency calls.',
    location: { lat: 28.6050, lng: 77.1990, address: 'Dwarka, New Delhi' },
    serviceRadius: 20, rating: 4.3, reviewCount: 54, completedJobs: 88,
    status: 'approved', isAvailable: true,
    documents: [
      { id: 'd7', type: 'id_proof', label: 'Aadhaar Card', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-02-01T10:00:00Z' },
    ],
    portfolio: [],
    joinedAt: '2024-02-01T00:00:00Z', responseTime: 15,
    priceMultiplier: 1.0, flagged: false,
    skills: ['Emergency Repair', 'Solar Installation', 'AC Wiring'], languages: ['Hindi', 'English'],
  },
  {
    id: 'p6', userId: 'u7', name: 'Kavita Rao', email: 'kavita@example.com', phone: '9321098765',
    category: 'Home Cleaner', categoryId: 'cleaner',
    bio: 'Experienced house cleaner. Reliable and thorough.',
    location: { lat: 28.5800, lng: 77.2300, address: 'Saket, New Delhi' },
    serviceRadius: 10, rating: 4.7, reviewCount: 112, completedJobs: 190,
    status: 'approved', isAvailable: true,
    documents: [
      { id: 'd8', type: 'id_proof', label: 'Aadhaar Card', url: '/placeholder.svg', status: 'approved', uploadedAt: '2024-01-25T10:00:00Z' },
    ],
    portfolio: [
      { id: 'po5', type: 'photo', url: 'https://placehold.co/400x300?text=Spotless+clean+modern+living+room', caption: 'Living room cleaning', uploadedAt: '2024-02-20T00:00:00Z' },
    ],
    joinedAt: '2024-01-25T00:00:00Z', responseTime: 10,
    priceMultiplier: 1.0, flagged: false,
    skills: ['Deep Cleaning', 'Eco-friendly Products', 'Post-renovation'], languages: ['Hindi', 'English', 'Telugu'],
  },
]

const SAMPLE_BOOKINGS: Booking[] = [
  {
    id: 'b1', customerId: 'cu1', customerName: 'Anjali Mishra', customerPhone: '9111111111',
    providerId: 'p1', providerName: 'Ramesh Kumar',
    categoryId: 'electrician', categoryName: 'Electrician',
    description: 'Switchboard not working in master bedroom',
    scheduledAt: '2024-03-15T10:00:00Z',
    address: '42, Sector 5, RK Puram, New Delhi',
    coordinates: { lat: 28.5700, lng: 77.1800 },
    status: 'completed', basePrice: 299, demandMultiplier: 1.1, finalPrice: 329,
    rating: 5, review: 'Excellent work! Very professional.',
    createdAt: '2024-03-14T09:00:00Z', updatedAt: '2024-03-15T12:00:00Z',
    distance: 3.2,
  },
  {
    id: 'b2', customerId: 'cu1', customerName: 'Anjali Mishra', customerPhone: '9111111111',
    categoryId: 'plumber', categoryName: 'Plumber',
    description: 'Kitchen sink is leaking, needs urgent repair',
    scheduledAt: new Date(Date.now() + 86400000).toISOString(),
    address: '42, Sector 5, RK Puram, New Delhi',
    coordinates: { lat: 28.5700, lng: 77.1800 },
    status: 'pending', basePrice: 349, demandMultiplier: 1.2, finalPrice: 419,
    createdAt: '2024-03-19T10:00:00Z', updatedAt: '2024-03-19T10:00:00Z',
  },
  {
    id: 'b3', customerId: 'cu2', customerName: 'Rajiv Nair', customerPhone: '9222222222',
    providerId: 'p3', providerName: 'Priya Sharma',
    categoryId: 'cook', categoryName: 'Cook / Chef',
    description: 'Need a cook for family dinner party (15 guests)',
    scheduledAt: new Date(Date.now() + 2 * 86400000).toISOString(),
    address: '7, Green Park Extension, New Delhi',
    coordinates: { lat: 28.5600, lng: 77.2000 },
    status: 'confirmed', basePrice: 399, demandMultiplier: 1.0, finalPrice: 399,
    createdAt: '2024-03-18T11:00:00Z', updatedAt: '2024-03-18T14:00:00Z',
    estimatedArrival: 25, distance: 5.8,
  },
]

const SAMPLE_REVIEWS: Review[] = [
  {
    id: 'r1', bookingId: 'b1', customerId: 'cu1', customerName: 'Anjali Mishra',
    providerId: 'p1', rating: 5,
    comment: 'Ramesh was extremely professional. Fixed the switchboard quickly and cleaned up afterwards.',
    createdAt: '2024-03-15T13:00:00Z',
  },
  {
    id: 'r2', bookingId: 'b10', customerId: 'cu3', customerName: 'Deepa Gupta',
    providerId: 'p1', rating: 4,
    comment: 'Good work, came on time. Slightly expensive but quality was great.',
    createdAt: '2024-03-10T11:00:00Z',
  },
  {
    id: 'r3', bookingId: 'b11', customerId: 'cu2', customerName: 'Rajiv Nair',
    providerId: 'p3', rating: 5,
    comment: 'Priya made the most amazing food for our party. All guests loved it!',
    createdAt: '2024-03-12T18:00:00Z',
  },
]

// ─── localStorage Keys ────────────────────────────────────────

const KEYS = {
  CURRENT_USER: 'ps_current_user',
  USERS: 'ps_users',
  PROVIDERS: 'ps_providers',
  BOOKINGS: 'ps_bookings',
  MESSAGES: 'ps_messages',
  REVIEWS: 'ps_reviews',
  REPORTS: 'ps_reports',
  COMPLAINTS: 'ps_complaints',
  NOTIFICATIONS: 'ps_notifications',
  OTP_STORE: 'ps_otps',
  INIT_DONE: 'ps_init_done',
}

// ─── Generic localStorage helpers ────────────────────────────

function ls_get<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch { return fallback }
}

function ls_set<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return
  try { localStorage.setItem(key, JSON.stringify(value)) } catch {}
}

// ─── Initialise seed data ─────────────────────────────────────

export function initStore(): void {
  if (typeof window === 'undefined') return
  // Migrate: clear old admin credentials if they exist
  const oldUsers = ls_get<User[]>(KEYS.USERS, [])
  if (oldUsers.some(u => u.email === 'admin@pathaksons.com')) {
    localStorage.removeItem(KEYS.INIT_DONE)
  }
  if (!localStorage.getItem(KEYS.INIT_DONE)) {
    ls_set(KEYS.PROVIDERS, SAMPLE_PROVIDERS)
    ls_set(KEYS.BOOKINGS, SAMPLE_BOOKINGS)
    ls_set(KEYS.REVIEWS, SAMPLE_REVIEWS)
    ls_set(KEYS.USERS, [
      { id: 'admin1', name: 'Admin', email: 'admin@hanuman.com', role: 'admin', status: 'active', createdAt: new Date().toISOString() },
    ])
    ls_set(KEYS.MESSAGES, [])
    ls_set(KEYS.REPORTS, [])
    ls_set(KEYS.COMPLAINTS, [])
    ls_set(KEYS.NOTIFICATIONS, [])
    localStorage.setItem(KEYS.INIT_DONE, '1')
  }
}

// ─── Auth ─────────────────────────────────────────────────────

export function getCurrentUser(): User | null {
  return ls_get<User | null>(KEYS.CURRENT_USER, null)
}

export function setCurrentUser(user: User | null): void {
  ls_set(KEYS.CURRENT_USER, user)
}

export function logout(): void {
  localStorage.removeItem(KEYS.CURRENT_USER)
}

export function registerUser(data: { name: string; email: string; phone?: string; password?: string; role: 'customer' | 'provider'; aadhaar?: string }): User {
  const users = ls_get<User[]>(KEYS.USERS, [])
  const existing = users.find(u => u.email.toLowerCase() === data.email.toLowerCase())
  if (existing) throw new Error('Email already registered')
  if (data.phone) {
    const phoneExists = users.find(u => u.phone && u.phone === data.phone)
    if (phoneExists) throw new Error('Phone number already registered with another account')
  }
  const user: User = {
    id: 'u_' + Date.now(),
    name: data.name,
    email: data.email,
    phone: data.phone ?? '',
    role: data.role,
    status: 'active',
    emailVerified: false,
    createdAt: new Date().toISOString(),
  }
  ls_set(KEYS.USERS, [...users, user])
  if (data.role === 'provider') {
    const providers = ls_get<Provider[]>(KEYS.PROVIDERS, [])
    const newProvider: Provider = {
      id: 'p_' + Date.now(),
      userId: user.id,
      name: user.name,
      email: user.email,
      phone: '',
      category: '',
      categoryId: '',
      bio: '',
      location: { lat: 28.6139, lng: 77.2090, address: '' },
      serviceRadius: 10,
      rating: 0,
      reviewCount: 0,
      completedJobs: 0,
      status: 'pending_approval',
      isAvailable: false,
      documents: [],
      portfolio: [],
      joinedAt: new Date().toISOString(),
      responseTime: 0,
      priceMultiplier: 1.0,
      flagged: false,
      skills: [],
      languages: [],
    }
    ls_set(KEYS.PROVIDERS, [...providers, newProvider])
  }
  return user
}

export function loginWithEmail(email: string, password: string): User {
  const users = ls_get<User[]>(KEYS.USERS, [])
  // Admin login with fixed credentials
  if (email.toLowerCase() === 'admin@hanuman.com') {
    if (password !== 'ram@5262') throw new Error('Invalid password')
    const adminUser: User = { id: 'admin1', name: 'Admin', email, role: 'admin', status: 'active', createdAt: new Date().toISOString() }
    return adminUser
  }
  const user = users.find(u => u.email.toLowerCase() === email.toLowerCase())
  if (!user) throw new Error('No account found with this email')
  return user
}

// ─── OTP System ───────────────────────────────────────────────

export function generateOtp(email: string, purpose: OTPSession['purpose'] = 'login'): string {
  const otp = Math.floor(100000 + Math.random() * 900000).toString()
  const sessions = ls_get<OTPSession[]>(KEYS.OTP_STORE, []).filter(s => s.email !== email || s.purpose !== purpose)
  sessions.push({ email, otp, expiresAt: Date.now() + 10 * 60 * 1000, purpose })
  ls_set(KEYS.OTP_STORE, sessions)
  // In production this would send a real email; in dev we log + return
  console.log(`[OTP EMAIL] To: ${email} | Code: ${otp} | Purpose: ${purpose}`)
  return otp
}

export function verifyOtp(email: string, otp: string, purpose: OTPSession['purpose'] = 'login'): boolean {
  const sessions = ls_get<OTPSession[]>(KEYS.OTP_STORE, [])
  const idx = sessions.findIndex(s => s.email === email && s.purpose === purpose)
  if (idx === -1) return false
  const session = sessions[idx]
  if (Date.now() > session.expiresAt) return false
  if (session.otp !== otp) return false
  sessions.splice(idx, 1)
  ls_set(KEYS.OTP_STORE, sessions)
  return true
}

export function getUserByEmail(email: string): User | null {
  const users = ls_get<User[]>(KEYS.USERS, [])
  return users.find(u => u.email.toLowerCase() === email.toLowerCase()) ?? null
}

export function markEmailVerified(email: string): void {
  const users = ls_get<User[]>(KEYS.USERS, []).map(u =>
    u.email.toLowerCase() === email.toLowerCase() ? { ...u, emailVerified: true } : u
  )
  ls_set(KEYS.USERS, users)
  const cu = getCurrentUser()
  if (cu?.email.toLowerCase() === email.toLowerCase()) {
    setCurrentUser({ ...cu, emailVerified: true })
  }
}

// ─── Providers ────────────────────────────────────────────────

export function getProviders(): Provider[] {
  return ls_get<Provider[]>(KEYS.PROVIDERS, SAMPLE_PROVIDERS)
}

export function getApprovedProviders(): Provider[] {
  return getProviders().filter(p => p.status === 'approved')
}

export function getPendingProviders(): Provider[] {
  return getProviders().filter(p => p.status === 'pending_approval')
}

export function getProviderByUserId(userId: string): Provider | null {
  return getProviders().find(p => p.userId === userId) || null
}

export function getProviderById(id: string): Provider | null {
  return getProviders().find(p => p.id === id) || null
}

export function updateProvider(id: string, updates: Partial<Provider>): void {
  const providers = getProviders()
  const idx = providers.findIndex(p => p.id === id)
  if (idx !== -1) {
    providers[idx] = { ...providers[idx], ...updates }
    ls_set(KEYS.PROVIDERS, providers)
  }
}

export function approveProvider(id: string): void {
  updateProvider(id, { status: 'approved', isAvailable: true })
}

export function rejectProvider(id: string, reason: string): void {
  updateProvider(id, { status: 'rejected', rejectionReason: reason })
}

export function deleteProvider(id: string): void {
  const providers = getProviders()
  ls_set(KEYS.PROVIDERS, providers.filter(p => p.id !== id))
}

export function getProviderEarnings(providerId: string): number {
  return getBookings()
    .filter(b => b.providerId === providerId && b.status === 'completed')
    .reduce((sum, b) => sum + b.finalPrice, 0)
}

export function calcDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLng = (lng2 - lng1) * Math.PI / 180
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
}

export function getNearbyProviders(lat: number, lng: number, categoryId?: string): Provider[] {
  const providers = getApprovedProviders()
  return providers
    .filter(p => !categoryId || p.categoryId === categoryId)
    .map(p => ({ ...p, _dist: calcDistance(lat, lng, p.location.lat, p.location.lng) }))
    .filter(p => (p as Provider & { _dist: number })._dist <= p.serviceRadius)
    .sort((a, b) => {
      const da = (a as Provider & { _dist: number })._dist
      const db = (b as Provider & { _dist: number })._dist
      const sA = a.rating * 0.5 + (1 / (da + 1)) * 30 + (1 / (a.responseTime + 1)) * 20
      const sB = b.rating * 0.5 + (1 / (db + 1)) * 30 + (1 / (b.responseTime + 1)) * 20
      return sB - sA
    })
}

// ─── Demand Multiplier ────────────────────────────────────────

export function getDemandMultiplier(categoryId: string): number {
  const bookings = getBookings()
  const recentCount = bookings.filter(b =>
    b.categoryId === categoryId &&
    b.status === 'pending' &&
    Date.now() - new Date(b.createdAt).getTime() < 3600000
  ).length
  if (recentCount >= 5) return 1.3
  if (recentCount >= 3) return 1.2
  if (recentCount >= 2) return 1.1
  return 1.0
}

// ─── Bookings ─────────────────────────────────────────────────

export function getBookings(): Booking[] {
  return ls_get<Booking[]>(KEYS.BOOKINGS, SAMPLE_BOOKINGS)
}

export function getBookingsByCustomer(customerId: string): Booking[] {
  return getBookings().filter(b => b.customerId === customerId)
}

export function getBookingsByProvider(providerId: string): Booking[] {
  return getBookings().filter(b => b.providerId === providerId)
}

export function getBookingById(id: string): Booking | null {
  return getBookings().find(b => b.id === id) || null
}

export function createBooking(data: Omit<Booking, 'id' | 'createdAt' | 'updatedAt'>): Booking {
  const bookings = getBookings()
  const booking: Booking = {
    ...data,
    id: 'b_' + Date.now(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  ls_set(KEYS.BOOKINGS, [...bookings, booking])
  return booking
}

export function updateBooking(id: string, updates: Partial<Booking>): void {
  const bookings = getBookings()
  const idx = bookings.findIndex(b => b.id === id)
  if (idx !== -1) {
    bookings[idx] = { ...bookings[idx], ...updates, updatedAt: new Date().toISOString() }
    ls_set(KEYS.BOOKINGS, bookings)
  }
}

// ─── Messages ─────────────────────────────────────────────────

export function getMessages(bookingId: string): Message[] {
  return ls_get<Message[]>(KEYS.MESSAGES, []).filter(m => m.bookingId === bookingId)
}

export function sendMessage(msg: Omit<Message, 'id' | 'sentAt' | 'read'>): Message {
  const messages = ls_get<Message[]>(KEYS.MESSAGES, [])
  const newMsg: Message = { ...msg, id: 'm_' + Date.now(), sentAt: new Date().toISOString(), read: false }
  ls_set(KEYS.MESSAGES, [...messages, newMsg])
  return newMsg
}

// ─── Reviews ──────────────────────────────────────────────────

export function getReviewsForProvider(providerId: string): Review[] {
  return ls_get<Review[]>(KEYS.REVIEWS, SAMPLE_REVIEWS).filter(r => r.providerId === providerId)
}

export function addReview(data: Omit<Review, 'id' | 'createdAt'>): void {
  const reviews = ls_get<Review[]>(KEYS.REVIEWS, [])
  const review: Review = { ...data, id: 'rv_' + Date.now(), createdAt: new Date().toISOString() }
  ls_set(KEYS.REVIEWS, [...reviews, review])
  // Recalc provider rating
  const allReviews = [...reviews, review].filter(r => r.providerId === data.providerId)
  const avgRating = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length
  updateProvider(data.providerId, { rating: Math.round(avgRating * 10) / 10, reviewCount: allReviews.length })
  updateBooking(data.bookingId, { rating: data.rating, review: data.comment })
}

// ─── Notifications ────────────────────────────────────────────

export function getNotifications(userId: string): Notification[] {
  return ls_get<Notification[]>(KEYS.NOTIFICATIONS, []).filter(n => n.userId === userId)
}

export function addNotification(data: Partial<Notification> & { userId: string; title: string; type: Notification['type'] }): void {
  const notifications = ls_get<Notification[]>(KEYS.NOTIFICATIONS, [])
  const notif: Notification = {
    message: data.body || data.message || '',
    link: data.bookingId ? `/dashboard` : data.link,
    ...data,
    id: 'n_' + Date.now(),
    createdAt: new Date().toISOString(),
    read: false,
  }
  ls_set(KEYS.NOTIFICATIONS, [...notifications, notif])
}

export function markNotificationRead(id: string): void {
  const notifications = ls_get<Notification[]>(KEYS.NOTIFICATIONS, [])
  const idx = notifications.findIndex(n => n.id === id)
  if (idx !== -1) {
    notifications[idx].read = true
    ls_set(KEYS.NOTIFICATIONS, notifications)
  }
}

export function markAllNotificationsRead(userId: string): void {
  const notifications = ls_get<Notification[]>(KEYS.NOTIFICATIONS, [])
  ls_set(KEYS.NOTIFICATIONS, notifications.map(n => n.userId === userId ? { ...n, read: true } : n))
}

// ─── Reports ──────────────────────────────────────────────────

export function getReports(): Report[] {
  return ls_get<Report[]>(KEYS.REPORTS, [])
}

export function createReport(data: Omit<Report, 'id' | 'createdAt' | 'status'>): Report {
  const reports = getReports()
  const report: Report = { ...data, id: 'rep_' + Date.now(), createdAt: new Date().toISOString(), status: 'open' }
  ls_set(KEYS.REPORTS, [...reports, report])
  return report
}

export function updateReport(id: string, updates: Partial<Report>): void {
  const reports = getReports()
  const idx = reports.findIndex(r => r.id === id)
  if (idx !== -1) {
    reports[idx] = { ...reports[idx], ...updates }
    ls_set(KEYS.REPORTS, reports)
  }
}

// ─── Complaints ───────────────────────────────────────────────

export function getComplaints(): Complaint[] {
  return ls_get<Complaint[]>(KEYS.COMPLAINTS, [])
}

export function createComplaint(data: Omit<Complaint, 'id' | 'createdAt' | 'status'>): Complaint {
  const complaints = getComplaints()
  const complaint: Complaint = { ...data, id: 'cmp_' + Date.now(), createdAt: new Date().toISOString(), status: 'open' }
  ls_set(KEYS.COMPLAINTS, [...complaints, complaint])
  return complaint
}

export function updateComplaint(id: string, updates: Partial<Complaint>): void {
  const complaints = getComplaints()
  const idx = complaints.findIndex(c => c.id === id)
  if (idx !== -1) {
    complaints[idx] = { ...complaints[idx], ...updates }
    ls_set(KEYS.COMPLAINTS, complaints)
  }
}

// ─── Admin Stats ──────────────────────────────────────────────

export function getAdminStats(): AdminStats {
  const providers = getProviders()
  const bookings = getBookings()
  const reports = getReports()
  const complaints = getComplaints()
  const users = ls_get<User[]>(KEYS.USERS, [])

  const bookingsByStatus = bookings.reduce((acc, b) => {
    acc[b.status] = (acc[b.status] || 0) + 1
    return acc
  }, {} as Record<string, number>) as AdminStats['bookingsByStatus']

  const revenueByCat = SERVICE_CATEGORIES.map(cat => ({
    categoryId: cat.id,
    categoryName: cat.name,
    revenue: bookings.filter(b => b.categoryId === cat.id && b.status === 'completed').reduce((sum, b) => sum + b.finalPrice, 0),
  }))

  const totalRevenue = bookings.filter(b => b.status === 'completed').reduce((sum, b) => sum + b.finalPrice, 0)
  const today = new Date(); today.setHours(0, 0, 0, 0)
  const todayBookings = bookings.filter(b => new Date(b.createdAt) >= today).length
  const activeBookings = bookings.filter(b => ['pending', 'confirmed', 'in_progress'].includes(b.status)).length
  const pendingApprovals = providers.filter(p => p.status === 'pending_approval').length
  const flaggedAccounts = providers.filter(p => p.flagged).length + users.filter((u: User) => u.status === 'flagged').length

  return {
    totalUsers: users.length,
    totalProviders: providers.length,
    totalBookings: bookings.length,
    activeBookings,
    totalRevenue,
    pendingProviders: pendingApprovals,
    pendingApprovals,
    openReports: reports.filter(r => r.status === 'open').length,
    openComplaints: complaints.filter(c => c.status === 'open').length,
    flaggedAccounts,
    todayBookings,
    bookingsByStatus,
    revenueByCategory: revenueByCat,
    recentBookings: bookings.slice(-10).reverse(),
  }
}

// ─── Formatters ───────────────────────────────────────────────

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount)
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

export function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

export function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000)
  if (seconds < 60) return 'Just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}
