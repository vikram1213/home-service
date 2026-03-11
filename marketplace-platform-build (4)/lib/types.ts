export type UserRole = 'customer' | 'provider' | 'admin'
export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled'
export type VerificationStatus = 'pending_approval' | 'approved' | 'rejected'
export type DocType = 'id_proof' | 'address_proof' | 'professional_cert'

export interface User {
  id: string
  name: string
  email: string
  role: UserRole
  status: 'active' | 'suspended' | 'flagged'
  avatar?: string
  phone?: string
  emailVerified?: boolean
  createdAt: string
}

export interface ServiceCategory {
  id: string
  name: string
  icon: string
  description: string
  basePrice: number
  unit: string
  color: string
}

export interface ProviderDocument {
  id: string
  type: DocType
  label: string
  url: string
  status: 'pending' | 'approved' | 'rejected'
  rejectionReason?: string
  uploadedAt: string
}

export interface PortfolioItem {
  id: string
  type: 'photo' | 'video'
  url: string
  caption: string
  uploadedAt: string
}

export interface Provider {
  id: string
  userId: string
  name: string
  email: string
  phone: string
  avatar?: string
  category: string
  categoryId: string
  bio: string
  location: { lat: number; lng: number; address: string }
  serviceRadius: number
  rating: number
  reviewCount: number
  completedJobs: number
  status: VerificationStatus
  isAvailable: boolean
  documents: ProviderDocument[]
  portfolio: PortfolioItem[]
  joinedAt: string
  responseTime: number
  priceMultiplier: number
  flagged: boolean
  skills: string[]
  languages: string[]
  rejectionReason?: string
  aadhaarNumber?: string
  experienceYears?: number
}

export interface Booking {
  id: string
  customerId: string
  customerName: string
  customerPhone?: string
  providerId?: string
  providerName?: string
  categoryId: string
  categoryName: string
  description: string
  scheduledAt: string
  address: string
  coordinates: { lat: number; lng: number }
  status: BookingStatus
  basePrice: number
  demandMultiplier: number
  finalPrice: number
  rating?: number
  review?: string
  createdAt: string
  updatedAt: string
  estimatedArrival?: number
  distance?: number
  // live tracking
  providerLat?: number
  providerLng?: number
}

export interface Message {
  id: string
  bookingId: string
  senderId: string
  senderName: string
  senderRole: UserRole
  text: string
  sentAt: string
  read: boolean
}

export interface Review {
  id: string
  bookingId: string
  customerId: string
  customerName: string
  providerId: string
  rating: number
  comment: string
  createdAt: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  body?: string
  type: 'booking' | 'review' | 'system' | 'promo'
  read: boolean
  createdAt: string
  link?: string
  bookingId?: string
}

export interface Report {
  id: string
  reporterId: string
  reportedId: string
  bookingId?: string
  reason: string
  description: string
  status: 'open' | 'investigating' | 'resolved'
  createdAt: string
}

export interface Complaint {
  id: string
  userId: string
  bookingId?: string
  subject: string
  description: string
  status: 'open' | 'in_review' | 'resolved'
  createdAt: string
}

export interface AdminStats {
  totalUsers: number
  totalProviders: number
  totalBookings: number
  activeBookings: number
  totalRevenue: number
  pendingProviders: number
  pendingApprovals: number
  openReports: number
  openComplaints: number
  flaggedAccounts: number
  todayBookings: number
  bookingsByStatus: Record<BookingStatus, number>
  revenueByCategory: { categoryId: string; categoryName: string; revenue: number }[]
  recentBookings: Booking[]
}

export interface OTPSession {
  email: string
  otp: string
  expiresAt: number
  purpose: 'login' | 'register' | 'verify_email'
}
