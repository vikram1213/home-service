// ─── Services by Pathak & Sons – Central Mock Data Store ───────────────────
// This simulates MongoDB collections using localStorage for persistence.
// Replace each section with real API calls when connecting to Node/Express backend.

export type Role = "customer" | "provider" | "admin"
export type BookingStatus = "pending" | "accepted" | "in_progress" | "completed" | "cancelled"
export type VerificationStatus = "pending" | "approved" | "rejected"
export type AvailabilityStatus = "available" | "busy" | "offline"

export interface User {
  id: string
  name: string
  email: string
  phone: string
  role: Role
  profilePhoto: string
  emailVerified: boolean
  createdAt: string
  status: "active" | "suspended" | "flagged"
  passwordHash?: string
}

export interface Provider {
  id: string
  userId: string
  serviceCategory: string
  experienceYears: number
  rating: number
  totalReviews: number
  availabilityStatus: AvailabilityStatus
  locationLat: number
  locationLng: number
  locationCity: string
  verificationStatus: VerificationStatus
  rejectionReason?: string
  portfolioPhotos: string[]
  bio: string
  completedJobs: number
  responseTime: string
  pricePerHour: number
  skills: string[]
}

export interface ProviderDocument {
  id: string
  providerId: string
  documentType: "id_proof" | "address_proof" | "certification"
  documentUrl: string
  uploadDate: string
  verificationStatus: VerificationStatus
  rejectionReason?: string
}

export interface Service {
  id: string
  name: string
  category: string
  basePrice: number
  description: string
  icon: string
  demandMultiplier: number
  availableProviders: number
  imageUrl: string
  features: string[]
}

export interface Booking {
  id: string
  customerId: string
  providerId: string
  serviceId: string
  bookingTime: string
  serviceAddress: string
  price: number
  status: BookingStatus
  createdAt: string
  notes?: string
  serviceCategory: string
}

export interface Review {
  id: string
  bookingId: string
  customerId: string
  customerName: string
  providerId: string
  rating: number
  reviewText: string
  createdAt: string
}

export interface ChatMessage {
  id: string
  bookingId: string
  senderId: string
  senderName: string
  senderRole: Role
  messageText: string
  timestamp: string
  read: boolean
}

export interface Complaint {
  id: string
  userId: string
  providerId: string
  bookingId: string
  complaintText: string
  status: "open" | "under_review" | "resolved" | "dismissed"
  createdAt: string
  adminNote?: string
}

export interface Notification {
  id: string
  userId: string
  title: string
  message: string
  type: "booking" | "chat" | "review" | "system" | "warning"
  read: boolean
  createdAt: string
  link?: string
}

// ─── Seed Data ────────────────────────────────────────────────────────────────

export const SERVICES: Service[] = [
  {
    id: "svc_1",
    name: "Electrician",
    category: "electrical",
    basePrice: 299,
    description: "Certified electricians for wiring, repairs, installations and more.",
    icon: "Zap",
    demandMultiplier: 1.2,
    availableProviders: 12,
    imageUrl: "https://placehold.co/400x260?text=Electrician+Service+Professional+Work",
    features: ["Fan installation", "Wiring repair", "Switchboard fix", "MCB replacement", "Light fitting"],
  },
  {
    id: "svc_2",
    name: "Plumber",
    category: "plumbing",
    basePrice: 249,
    description: "Expert plumbers for leaks, blockages, pipe work and bathroom fittings.",
    icon: "Wrench",
    demandMultiplier: 1.0,
    availableProviders: 8,
    imageUrl: "https://placehold.co/400x260?text=Plumber+Expert+Pipe+Repair+Service",
    features: ["Pipe repair", "Tap fitting", "Drain cleaning", "Geyser install", "Toilet repair"],
  },
  {
    id: "svc_3",
    name: "Cook / Chef",
    category: "cooking",
    basePrice: 399,
    description: "Experienced home cooks for daily meals, parties and special occasions.",
    icon: "ChefHat",
    demandMultiplier: 0.9,
    availableProviders: 15,
    imageUrl: "https://placehold.co/400x260?text=Professional+Home+Cook+Chef+Service",
    features: ["Daily meals", "Party catering", "Tiffin service", "Baking", "Multi-cuisine"],
  },
  {
    id: "svc_4",
    name: "Cleaner",
    category: "cleaning",
    basePrice: 199,
    description: "Professional home and office cleaning with eco-friendly products.",
    icon: "Sparkles",
    demandMultiplier: 1.1,
    availableProviders: 20,
    imageUrl: "https://placehold.co/400x260?text=Professional+Home+Cleaning+Service",
    features: ["Deep cleaning", "Bathroom clean", "Kitchen clean", "Sofa cleaning", "Floor mopping"],
  },
  {
    id: "svc_5",
    name: "Driver",
    category: "transport",
    basePrice: 349,
    description: "Trained drivers for daily commute, outstation trips and event travel.",
    icon: "Car",
    demandMultiplier: 1.3,
    availableProviders: 6,
    imageUrl: "https://placehold.co/400x260?text=Professional+Driver+Transport+Service",
    features: ["Daily commute", "Airport pickup", "Outstation", "Night driving", "Event hire"],
  },
  {
    id: "svc_6",
    name: "Security Guard",
    category: "security",
    basePrice: 599,
    description: "Trained security personnel for homes, offices and events.",
    icon: "Shield",
    demandMultiplier: 1.0,
    availableProviders: 4,
    imageUrl: "https://placehold.co/400x260?text=Security+Guard+Professional+Service",
    features: ["24x7 duty", "CCTV monitoring", "Event security", "Night watch", "Gate keeping"],
  },
  {
    id: "svc_7",
    name: "Home Repair",
    category: "repair",
    basePrice: 349,
    description: "Handyman services for painting, carpentry, AC, appliance repairs and more.",
    icon: "Hammer",
    demandMultiplier: 1.15,
    availableProviders: 10,
    imageUrl: "https://placehold.co/400x260?text=Home+Repair+Handyman+Expert+Service",
    features: ["Painting", "Carpentry", "AC repair", "Appliance fix", "Wall patching"],
  },
  {
    id: "svc_8",
    name: "Babysitter / Nanny",
    category: "childcare",
    basePrice: 299,
    description: "Trusted and background-verified nannies and babysitters.",
    icon: "Heart",
    demandMultiplier: 0.8,
    availableProviders: 9,
    imageUrl: "https://placehold.co/400x260?text=Trusted+Babysitter+Nanny+Childcare+Service",
    features: ["Day care", "Night care", "Homework help", "Infant care", "Weekend care"],
  },
]

export const MOCK_PROVIDERS: Provider[] = [
  {
    id: "prov_1",
    userId: "usr_p1",
    serviceCategory: "electrical",
    experienceYears: 8,
    rating: 4.8,
    totalReviews: 134,
    availabilityStatus: "available",
    locationLat: 28.6139,
    locationLng: 77.209,
    locationCity: "New Delhi",
    verificationStatus: "approved",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Electrical+Work+Portfolio+Photo+One",
      "https://placehold.co/300x200?text=Electrical+Work+Portfolio+Photo+Two",
    ],
    bio: "8+ years experience in residential and commercial electrical work. Certified by NSDC.",
    completedJobs: 312,
    responseTime: "~5 min",
    pricePerHour: 350,
    skills: ["Wiring", "Panel upgrade", "Fan fitting", "MCB"],
  },
  {
    id: "prov_2",
    userId: "usr_p2",
    serviceCategory: "plumbing",
    experienceYears: 5,
    rating: 4.6,
    totalReviews: 89,
    availabilityStatus: "available",
    locationLat: 28.6229,
    locationLng: 77.2085,
    locationCity: "New Delhi",
    verificationStatus: "approved",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Plumbing+Work+Portfolio+Photo+One",
      "https://placehold.co/300x200?text=Plumbing+Work+Portfolio+Photo+Two",
    ],
    bio: "Expert plumber handling all pipe, drainage and bathroom fitting works across Delhi.",
    completedJobs: 201,
    responseTime: "~8 min",
    pricePerHour: 280,
    skills: ["Pipe repair", "Drain unblock", "Geyser", "Taps"],
  },
  {
    id: "prov_3",
    userId: "usr_p3",
    serviceCategory: "cooking",
    experienceYears: 12,
    rating: 4.9,
    totalReviews: 221,
    availabilityStatus: "available",
    locationLat: 28.6100,
    locationLng: 77.2310,
    locationCity: "New Delhi",
    verificationStatus: "approved",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Cooking+Food+Portfolio+Photo+One",
      "https://placehold.co/300x200?text=Cooking+Food+Portfolio+Photo+Two",
    ],
    bio: "Trained chef with 12 years experience in North Indian, South Indian and Chinese cuisine.",
    completedJobs: 445,
    responseTime: "~3 min",
    pricePerHour: 450,
    skills: ["North Indian", "South Indian", "Chinese", "Baking"],
  },
  {
    id: "prov_4",
    userId: "usr_p4",
    serviceCategory: "cleaning",
    experienceYears: 4,
    rating: 4.5,
    totalReviews: 67,
    availabilityStatus: "busy",
    locationLat: 28.6300,
    locationLng: 77.2150,
    locationCity: "New Delhi",
    verificationStatus: "approved",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Home+Cleaning+Portfolio+Photo+One",
      "https://placehold.co/300x200?text=Home+Cleaning+Portfolio+Photo+Two",
    ],
    bio: "Professional cleaner using eco-friendly products. Specialist in deep cleaning.",
    completedJobs: 178,
    responseTime: "~10 min",
    pricePerHour: 220,
    skills: ["Deep clean", "Bathroom", "Kitchen", "Sofa"],
  },
  {
    id: "prov_5",
    userId: "usr_p5",
    serviceCategory: "transport",
    experienceYears: 7,
    rating: 4.7,
    totalReviews: 156,
    availabilityStatus: "available",
    locationLat: 28.6050,
    locationLng: 77.2400,
    locationCity: "New Delhi",
    verificationStatus: "approved",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Driver+Transport+Portfolio+Photo+One",
      "https://placehold.co/300x200?text=Driver+Transport+Portfolio+Photo+Two",
    ],
    bio: "Professional driver with commercial license. Expert in city driving and outstation trips.",
    completedJobs: 389,
    responseTime: "~4 min",
    pricePerHour: 380,
    skills: ["City driving", "Outstation", "Airport", "Night shift"],
  },
  {
    id: "prov_6",
    userId: "usr_p6",
    serviceCategory: "security",
    experienceYears: 10,
    rating: 4.6,
    totalReviews: 44,
    availabilityStatus: "available",
    locationLat: 28.6200,
    locationLng: 77.2050,
    locationCity: "New Delhi",
    verificationStatus: "pending",
    portfolioPhotos: [
      "https://placehold.co/300x200?text=Security+Guard+Portfolio+Photo+One",
    ],
    bio: "Ex-army personnel with 10 years security experience. Available for 24x7 duty.",
    completedJobs: 89,
    responseTime: "~15 min",
    pricePerHour: 650,
    skills: ["Gate duty", "CCTV", "Event security", "Night watch"],
  },
]

export const MOCK_REVIEWS: Review[] = [
  {
    id: "rev_1",
    bookingId: "book_1",
    customerId: "usr_c1",
    customerName: "Priya Sharma",
    providerId: "prov_1",
    rating: 5,
    reviewText: "Excellent work! Ramesh fixed our entire wiring issue within 2 hours. Very professional.",
    createdAt: "2024-12-10T10:00:00Z",
  },
  {
    id: "rev_2",
    bookingId: "book_2",
    customerId: "usr_c2",
    customerName: "Arjun Mehta",
    providerId: "prov_1",
    rating: 4,
    reviewText: "Good service, came on time. Fixed the MCB box properly. Will hire again.",
    createdAt: "2024-12-08T14:30:00Z",
  },
  {
    id: "rev_3",
    bookingId: "book_3",
    customerId: "usr_c3",
    customerName: "Sunita Rao",
    providerId: "prov_3",
    rating: 5,
    reviewText: "Amazing cook! The food was delicious and she was very hygienic. Highly recommended.",
    createdAt: "2024-12-05T12:00:00Z",
  },
]

export const MOCK_BOOKINGS: Booking[] = [
  {
    id: "book_1",
    customerId: "usr_c1",
    providerId: "prov_1",
    serviceId: "svc_1",
    bookingTime: "2025-01-15T10:00:00Z",
    serviceAddress: "A-42, Lajpat Nagar, New Delhi",
    price: 450,
    status: "completed",
    createdAt: "2025-01-14T18:00:00Z",
    serviceCategory: "Electrician",
  },
  {
    id: "book_2",
    customerId: "usr_c1",
    providerId: "prov_2",
    serviceId: "svc_2",
    bookingTime: "2025-01-20T14:00:00Z",
    serviceAddress: "A-42, Lajpat Nagar, New Delhi",
    price: 350,
    status: "pending",
    createdAt: "2025-01-19T10:00:00Z",
    serviceCategory: "Plumber",
  },
]

export const PROVIDER_USERS: User[] = [
  {
    id: "usr_p1",
    name: "Ramesh Kumar",
    email: "ramesh@example.com",
    phone: "9876543210",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=RK",
    emailVerified: true,
    createdAt: "2024-06-01T00:00:00Z",
    status: "active",
  },
  {
    id: "usr_p2",
    name: "Sunil Verma",
    email: "sunil@example.com",
    phone: "9876543211",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=SV",
    emailVerified: true,
    createdAt: "2024-07-01T00:00:00Z",
    status: "active",
  },
  {
    id: "usr_p3",
    name: "Geeta Devi",
    email: "geeta@example.com",
    phone: "9876543212",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=GD",
    emailVerified: true,
    createdAt: "2024-05-01T00:00:00Z",
    status: "active",
  },
  {
    id: "usr_p4",
    name: "Rohit Singh",
    email: "rohit@example.com",
    phone: "9876543213",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=RS",
    emailVerified: true,
    createdAt: "2024-08-01T00:00:00Z",
    status: "active",
  },
  {
    id: "usr_p5",
    name: "Manoj Yadav",
    email: "manoj@example.com",
    phone: "9876543214",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=MY",
    emailVerified: true,
    createdAt: "2024-09-01T00:00:00Z",
    status: "active",
  },
  {
    id: "usr_p6",
    name: "Devendra Chauhan",
    email: "devendra@example.com",
    phone: "9876543215",
    role: "provider",
    profilePhoto: "https://placehold.co/80x80?text=DC",
    emailVerified: true,
    createdAt: "2024-10-01T00:00:00Z",
    status: "active",
  },
]

// ─── LocalStorage Helpers ─────────────────────────────────────────────────────

export function getStoredUser(): User | null {
  if (typeof window === "undefined") return null
  try {
    const raw = localStorage.getItem("ps_user")
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setStoredUser(user: User | null) {
  if (typeof window === "undefined") return
  if (user) {
    localStorage.setItem("ps_user", JSON.stringify(user))
  } else {
    localStorage.removeItem("ps_user")
  }
}

export function getStoredBookings(): Booking[] {
  if (typeof window === "undefined") return MOCK_BOOKINGS
  try {
    const raw = localStorage.getItem("ps_bookings")
    return raw ? JSON.parse(raw) : MOCK_BOOKINGS
  } catch {
    return MOCK_BOOKINGS
  }
}

export function addBooking(booking: Booking) {
  const bookings = getStoredBookings()
  bookings.push(booking)
  localStorage.setItem("ps_bookings", JSON.stringify(bookings))
}

export function getStoredMessages(bookingId: string): ChatMessage[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem(`ps_chat_${bookingId}`)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addMessage(bookingId: string, message: ChatMessage) {
  const messages = getStoredMessages(bookingId)
  messages.push(message)
  localStorage.setItem(`ps_chat_${bookingId}`, JSON.stringify(messages))
}

export function getStoredComplaints(): Complaint[] {
  if (typeof window === "undefined") return []
  try {
    const raw = localStorage.getItem("ps_complaints")
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function addComplaint(complaint: Complaint) {
  const complaints = getStoredComplaints()
  complaints.push(complaint)
  localStorage.setItem("ps_complaints", JSON.stringify(complaints))
}

export function getStoredReviews(): Review[] {
  if (typeof window === "undefined") return MOCK_REVIEWS
  try {
    const raw = localStorage.getItem("ps_reviews")
    return raw ? JSON.parse(raw) : MOCK_REVIEWS
  } catch {
    return MOCK_REVIEWS
  }
}

export function addReview(review: Review) {
  const reviews = getStoredReviews()
  reviews.push(review)
  localStorage.setItem("ps_reviews", JSON.stringify(reviews))
}

// ─── Pricing Engine ───────────────────────────────────────────────────────────

export function calculateDynamicPrice(basePrice: number, demandMultiplier: number): number {
  return Math.round(basePrice * demandMultiplier)
}

// ─── Distance Calculator (Haversine) ─────────────────────────────────────────

export function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371
  const dLat = ((lat2 - lat1) * Math.PI) / 180
  const dLng = ((lng2 - lng1) * Math.PI) / 180
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return Math.round(R * c * 10) / 10
}

// ─── OTP Simulator ───────────────────────────────────────────────────────────

export function generateOTP(): string {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// ─── Fraud Detection ─────────────────────────────────────────────────────────

export function checkFraudFlags(userId: string): string[] {
  const bookings = getStoredBookings()
  const userBookings = bookings.filter((b) => b.customerId === userId)
  const flags: string[] = []
  const lastHour = Date.now() - 3600000
  const recentBookings = userBookings.filter((b) => new Date(b.createdAt).getTime() > lastHour)
  if (recentBookings.length > 5) flags.push("Too many bookings in 1 hour")
  const cancelledCount = userBookings.filter((b) => b.status === "cancelled").length
  if (cancelledCount > 3) flags.push("High cancellation rate")
  return flags
}
