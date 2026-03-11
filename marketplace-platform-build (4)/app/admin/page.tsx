'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  Users, Briefcase, CalendarDays, DollarSign, AlertTriangle,
  CheckCircle2, XCircle, Clock, Shield, FileText, Star, Flag,
  Loader2, Search, TrendingUp, MapPin, Phone, Mail,
  Trash2, ChevronDown, Eye, Ban, RefreshCw, X,
  Image as ImageIcon, Play, IndianRupee, Calendar,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Input } from '@/components/ui/input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog'
import { AppProvider, useApp } from '@/lib/context'
import {
  getAdminStats, getPendingProviders, getProviders,
  getBookings, getComplaints, getReports,
  approveProvider, rejectProvider, updateProvider, deleteProvider,
  formatDate, formatCurrency, SERVICE_CATEGORIES,
  getProviderEarnings, getBookingsByProvider,
} from '@/lib/store'
import type { Provider, Booking, Complaint, Report } from '@/lib/types'

const REMOVAL_REASONS = [
  'Fake or fraudulent documents',
  'Multiple customer complaints',
  'Violation of service terms',
  'Inactive account (90+ days)',
  'Background check failed',
  'Duplicate account detected',
  'Unprofessional behavior reported',
  'Request by provider themselves',
  'Court order / legal requirement',
  'Other',
]

const REJECTION_REASONS = [
  'Blurry or unclear document image',
  'Expired document',
  'Incorrect document type submitted',
  'Mismatch with profile information',
  'Suspected fake / forged document',
  'Incomplete document',
  'Low quality scan or photo',
  'Aadhaar number not visible',
]

// ─── Stat Card ────────────────────────────────────────────────

function StatCard({ icon: Icon, label, value, color, trend }: {
  icon: React.ComponentType<{ className?: string }>
  label: string; value: string | number; color: string; trend?: string
}) {
  return (
    <div className="bg-white rounded-2xl border border-border p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className={`text-2xl font-extrabold mt-1 ${color}`}>{value}</p>
          {trend && <p className="text-xs text-green-600 mt-0.5 flex items-center gap-0.5"><TrendingUp className="h-3 w-3" />{trend}</p>}
        </div>
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color.replace('text-', 'bg-').replace('-600', '-50').replace('-500', '-50')}`}>
          <Icon className={`h-5 w-5 ${color}`} />
        </div>
      </div>
    </div>
  )
}

// ─── Full Provider Profile Modal ──────────────────────────────

function ProviderProfileModal({
  provider, open, onClose, onApprove, onReject, onSuspend, onUnsuspend, onDelete,
}: {
  provider: Provider | null
  open: boolean
  onClose: () => void
  onApprove: (p: Provider) => void
  onReject: (p: Provider) => void
  onSuspend: (p: Provider) => void
  onUnsuspend: (p: Provider) => void
  onDelete: (p: Provider) => void
}) {
  const [deleteModal, setDeleteModal] = useState(false)
  const [deleteReason, setDeleteReason] = useState('')
  const [lightboxImg, setLightboxImg] = useState<string | null>(null)

  if (!provider) return null

  const initials = provider.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
  const earnings = getProviderEarnings(provider.id)
  const providerBookings = getBookingsByProvider(provider.id)
  const completedBookings = providerBookings.filter(b => b.status === 'completed')

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0">
          {/* Header */}
          <div className="bg-secondary text-white p-6 rounded-t-lg">
            <div className="flex items-start gap-4">
              <div className="relative shrink-0">
                {provider.avatar ? (
                  <img
                    src={provider.avatar}
                    alt={`Profile photo of ${provider.name}`}
                    className="w-20 h-20 rounded-2xl object-cover border-2 border-white/20"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-2xl bg-primary/20 border-2 border-white/20 flex items-center justify-center">
                    <span className="text-white font-bold text-2xl">{initials}</span>
                  </div>
                )}
                <span className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[8px] font-bold ${
                  provider.isAvailable ? 'bg-green-500' : 'bg-gray-400'
                }`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="text-xl font-extrabold">{provider.name}</h2>
                  <Badge className={`text-[10px] border ${
                    provider.status === 'approved' ? 'bg-green-500/20 text-green-300 border-green-400/30' :
                    provider.status === 'rejected' ? 'bg-red-500/20 text-red-300 border-red-400/30' :
                    (provider.status as string) === 'suspended' ? 'bg-gray-500/20 text-gray-300 border-gray-400/30' :
                    'bg-yellow-500/20 text-yellow-300 border-yellow-400/30'
                  }`}>
                    {provider.status.replace('_', ' ')}
                  </Badge>
                  {provider.flagged && <Badge className="bg-red-500/20 text-red-300 border-red-400/30 text-[10px]">Flagged</Badge>}
                </div>
                <p className="text-white/70 text-sm mt-0.5">{provider.category}</p>
                <div className="flex flex-wrap gap-3 mt-2 text-xs text-white/60">
                  <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{provider.email}</span>
                  <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{provider.phone || 'N/A'}</span>
                  <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{provider.location.address || 'N/A'}</span>
                </div>
                {provider.rating > 0 && (
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="h-3.5 w-3.5 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-bold">{provider.rating}</span>
                    <span className="text-white/50 text-xs">({provider.reviewCount} reviews)</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {/* Key Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-green-50 rounded-xl p-3 text-center border border-green-100">
                <p className="text-lg font-extrabold text-green-700">{formatCurrency(earnings)}</p>
                <p className="text-[10px] text-green-600 mt-0.5">Total Earned</p>
              </div>
              <div className="bg-blue-50 rounded-xl p-3 text-center border border-blue-100">
                <p className="text-lg font-extrabold text-blue-700">{provider.completedJobs}</p>
                <p className="text-[10px] text-blue-600 mt-0.5">Jobs Completed</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-3 text-center border border-purple-100">
                <p className="text-lg font-extrabold text-purple-700">{providerBookings.length}</p>
                <p className="text-[10px] text-purple-600 mt-0.5">Total Bookings</p>
              </div>
            </div>

            {/* Identity Info */}
            <div className="bg-muted/40 rounded-xl p-4 space-y-2">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Identity & Account</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">Provider ID</span>
                  <p className="font-mono text-xs font-semibold mt-0.5">{provider.id}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">User ID</span>
                  <p className="font-mono text-xs font-semibold mt-0.5">{provider.userId}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Joined</span>
                  <p className="text-xs font-medium mt-0.5">{formatDate(provider.joinedAt)}</p>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Response Time</span>
                  <p className="text-xs font-medium mt-0.5">~{provider.responseTime} min</p>
                </div>
                {provider.aadhaarNumber && (
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground">Aadhaar Number</span>
                    <p className="font-mono text-xs font-semibold mt-0.5 flex items-center gap-1">
                      <Shield className="h-3 w-3 text-primary" />
                      {provider.aadhaarNumber.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
                    </p>
                  </div>
                )}
                {provider.bio && (
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground">Bio</span>
                    <p className="text-xs mt-0.5 leading-relaxed">{provider.bio}</p>
                  </div>
                )}
              </div>
              {provider.skills.length > 0 && (
                <div className="pt-2">
                  <span className="text-xs text-muted-foreground">Skills</span>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {provider.skills.map(s => (
                      <Badge key={s} variant="secondary" className="text-[10px]">{s}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Documents */}
            <div>
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Uploaded Documents</h4>
              {provider.documents.length === 0 ? (
                <p className="text-xs text-muted-foreground italic bg-muted/40 rounded-xl p-3">No documents uploaded yet</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {provider.documents.map(doc => (
                    <button
                      key={doc.id}
                      onClick={() => doc.url && doc.url.startsWith('data:image') ? setLightboxImg(doc.url) : undefined}
                      className="border border-border rounded-xl p-3 text-center hover:border-primary/40 transition-colors bg-white group"
                    >
                      <div className="w-full aspect-[4/3] rounded-lg bg-muted flex items-center justify-center mb-2 overflow-hidden">
                        {doc.url && doc.url.startsWith('data:image') ? (
                          <img src={doc.url} alt={doc.label} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                        ) : (
                          <FileText className="h-8 w-8 text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-[10px] font-medium line-clamp-1">{doc.label}</p>
                      <Badge className={`mt-1 text-[10px] ${
                        doc.status === 'approved' ? 'bg-green-100 text-green-700' :
                        doc.status === 'rejected' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {doc.status}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Portfolio */}
            {provider.portfolio.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Portfolio ({provider.portfolio.length})</h4>
                <div className="grid grid-cols-3 gap-2">
                  {provider.portfolio.map(item => (
                    <button
                      key={item.id}
                      onClick={() => item.type === 'photo' ? setLightboxImg(item.url) : undefined}
                      className="relative aspect-square rounded-xl overflow-hidden border border-border bg-muted hover:border-primary/40 transition-colors group"
                    >
                      {item.type === 'photo' ? (
                        <img src={item.url} alt={item.caption} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                      ) : (
                        <div className="w-full h-full bg-secondary flex flex-col items-center justify-center gap-1">
                          <Play className="h-8 w-8 text-white" />
                          <span className="text-[10px] text-white/60">Video</span>
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <Eye className="h-5 w-5 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Bookings */}
            {completedBookings.length > 0 && (
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">Recent Completed Jobs</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {completedBookings.slice(0, 5).map(b => (
                    <div key={b.id} className="flex items-center justify-between bg-muted/40 rounded-xl px-3 py-2.5">
                      <div>
                        <p className="text-xs font-medium">{b.customerName}</p>
                        <p className="text-[10px] text-muted-foreground">{b.categoryName} · {formatDate(b.scheduledAt)}</p>
                      </div>
                      <span className="text-xs font-bold text-green-700">{formatCurrency(b.finalPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Location */}
            <div className="bg-muted/40 rounded-xl p-3 flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium">{provider.location.address || 'Address not set'}</p>
                <p className="text-[10px] text-muted-foreground">Service radius: {provider.serviceRadius} km</p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-border">
              {provider.status === 'pending_approval' && (
                <>
                  <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 gap-1 flex-1" onClick={() => { onApprove(provider); onClose() }}>
                    <CheckCircle2 className="h-4 w-4" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" className="text-destructive border-destructive/30 gap-1 flex-1" onClick={() => { onReject(provider); onClose() }}>
                    <XCircle className="h-4 w-4" /> Reject
                  </Button>
                </>
              )}
              {provider.status === 'approved' && (
                <Button size="sm" variant="outline" className="text-orange-600 border-orange-200 hover:bg-orange-50 gap-1" onClick={() => { onSuspend(provider); onClose() }}>
                  <Ban className="h-4 w-4" /> Suspend
                </Button>
              )}
              {(provider.status as string) === 'suspended' && (
                <Button size="sm" variant="outline" className="text-green-600 border-green-200 hover:bg-green-50 gap-1" onClick={() => { onUnsuspend(provider); onClose() }}>
                  <RefreshCw className="h-4 w-4" /> Reinstate
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className="text-destructive border-destructive/30 hover:bg-destructive/5 gap-1 ml-auto"
                onClick={() => setDeleteModal(true)}
              >
                <Trash2 className="h-4 w-4" /> Remove Provider
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Modal */}
      <Dialog open={deleteModal} onOpenChange={setDeleteModal}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-destructive flex items-center gap-2">
              <Trash2 className="h-5 w-5" /> Remove Provider
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <p className="text-sm text-muted-foreground">
              You are about to permanently remove <span className="font-semibold text-foreground">{provider.name}</span>. This action cannot be undone.
            </p>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold">Reason for removal *</label>
              <div className="relative">
                <select
                  value={deleteReason}
                  onChange={e => setDeleteReason(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-destructive/30 bg-white appearance-none"
                >
                  <option value="">Select a reason</option>
                  {REMOVAL_REASONS.map(r => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
              </div>
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setDeleteModal(false)}>Cancel</Button>
            <Button
              size="sm"
              className="bg-destructive text-white hover:bg-destructive/90 gap-1"
              disabled={!deleteReason}
              onClick={() => {
                onDelete(provider)
                setDeleteModal(false)
                onClose()
              }}
            >
              <Trash2 className="h-4 w-4" /> Confirm Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Image Lightbox */}
      {lightboxImg && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4" onClick={() => setLightboxImg(null)}>
          <button className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center">
            <X className="h-5 w-5 text-white" />
          </button>
          <img src={lightboxImg} alt="Document preview" className="max-w-full max-h-full rounded-xl object-contain" onClick={e => e.stopPropagation()} />
        </div>
      )}
    </>
  )
}

// ─── Main Admin Dashboard ─────────────────────────────────────

function AdminDashboardContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const [stats, setStats] = useState<ReturnType<typeof getAdminStats> | null>(null)
  const [pendingProviders, setPendingProviders] = useState<Provider[]>([])
  const [allProviders, setAllProviders] = useState<Provider[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [complaints, setComplaints] = useState<Complaint[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [providerSearch, setProviderSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  // Modals
  const [profileModal, setProfileModal] = useState<{ provider: Provider | null; open: boolean }>({ provider: null, open: false })
  const [rejectModal, setRejectModal] = useState<{ provider: Provider | null; open: boolean }>({ provider: null, open: false })
  const [rejectReason, setRejectReason] = useState('')

  const refresh = () => {
    setStats(getAdminStats())
    setPendingProviders(getPendingProviders())
    setAllProviders(getProviders())
    setBookings(getBookings().sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    setComplaints(getComplaints())
    setReports(getReports())
  }

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (!isLoading && user && user.role !== 'admin') { router.push('/'); return }
    if (user) refresh()
  }, [user, isLoading, router])

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
  if (!user || user.role !== 'admin') return null

  const handleApprove = (provider: Provider) => { approveProvider(provider.id); refresh() }
  const handleReject = () => {
    if (!rejectModal.provider || !rejectReason) return
    rejectProvider(rejectModal.provider.id, rejectReason)
    setRejectModal({ provider: null, open: false })
    setRejectReason('')
    refresh()
  }
  const handleSuspend = (p: Provider) => { updateProvider(p.id, { status: 'suspended' as any, isAvailable: false }); refresh() }
  const handleUnsuspend = (p: Provider) => { updateProvider(p.id, { status: 'approved', isAvailable: true }); refresh() }
  const handleDelete = (p: Provider) => { deleteProvider(p.id); refresh() }

  const filteredProviders = allProviders.filter(p => {
    const matchSearch = p.name.toLowerCase().includes(providerSearch.toLowerCase()) ||
      p.email.toLowerCase().includes(providerSearch.toLowerCase()) ||
      p.category.toLowerCase().includes(providerSearch.toLowerCase())
    const matchStatus = statusFilter === 'all' || p.status === statusFilter
    return matchSearch && matchStatus
  })

  return (
    <div className="min-h-screen bg-background">
      {/* Admin Header */}
      <header className="bg-secondary text-white sticky top-0 z-50 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <div>
              <p className="font-extrabold text-sm text-white">Admin Panel</p>
              <p className="text-[10px] text-white/50">Pathak & Sons</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-green-400 mr-1 inline-block" />
              Live
            </Badge>
            <span className="text-xs text-white/60">{user.name}</span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6">
        {/* Stats */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <StatCard icon={Users} label="Total Users" value={stats.totalUsers} color="text-blue-600" trend="+12% this month" />
            <StatCard icon={Briefcase} label="Active Providers" value={stats.totalProviders} color="text-green-600" />
            <StatCard icon={CalendarDays} label="Active Bookings" value={stats.activeBookings} color="text-primary" />
            <StatCard icon={DollarSign} label="Total Revenue" value={formatCurrency(stats.totalRevenue)} color="text-purple-600" />
            <StatCard icon={Clock} label="Pending Approvals" value={stats.pendingApprovals} color="text-yellow-600" />
            <StatCard icon={AlertTriangle} label="Open Complaints" value={stats.openComplaints} color="text-red-500" />
            <StatCard icon={Flag} label="Flagged Accounts" value={stats.flaggedAccounts} color="text-orange-600" />
            <StatCard icon={CalendarDays} label="Today's Bookings" value={stats.todayBookings} color="text-teal-600" />
          </div>
        )}

        {/* Pending Approvals Alert */}
        {pendingProviders.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 mb-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-amber-900">{pendingProviders.length} Provider(s) Awaiting Approval</p>
                <p className="text-xs text-amber-700 mt-0.5">Review documents and verify identity</p>
              </div>
            </div>
            <Badge className="bg-amber-500 text-white text-xs px-3">{pendingProviders.length} pending</Badge>
          </div>
        )}

        <Tabs defaultValue="approvals">
          <TabsList className="grid grid-cols-2 md:grid-cols-4 mb-6 h-auto">
            <TabsTrigger value="approvals" className="text-xs py-2.5">
              Approvals
              {pendingProviders.length > 0 && <Badge className="ml-1.5 h-4 px-1 text-[10px] bg-primary text-white">{pendingProviders.length}</Badge>}
            </TabsTrigger>
            <TabsTrigger value="providers" className="text-xs py-2.5">All Providers</TabsTrigger>
            <TabsTrigger value="bookings" className="text-xs py-2.5">Bookings</TabsTrigger>
            <TabsTrigger value="complaints" className="text-xs py-2.5">
              Complaints
              {(complaints.filter(c => c.status === 'open').length + reports.filter(r => r.status === 'open').length) > 0 && (
                <Badge className="ml-1.5 h-4 px-1 text-[10px] bg-red-500 text-white">
                  {complaints.filter(c => c.status === 'open').length + reports.filter(r => r.status === 'open').length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          {/* ── Approvals Tab ── */}
          <TabsContent value="approvals">
            {pendingProviders.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-border">
                <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto mb-3" />
                <p className="font-semibold text-foreground">All caught up!</p>
                <p className="text-sm text-muted-foreground mt-1">No pending approvals at this time</p>
              </div>
            ) : (
              <div className="space-y-4">
                {pendingProviders.map(provider => {
                  const initials = provider.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                  return (
                    <div key={provider.id} className="bg-white rounded-2xl border border-border p-5 shadow-sm">
                      <div className="flex items-start gap-4 mb-4">
                        <button onClick={() => setProfileModal({ provider, open: true })} className="shrink-0">
                          <Avatar className="h-14 w-14 ring-2 ring-primary/20 hover:ring-primary transition-all">
                            <AvatarImage src={provider.avatar} />
                            <AvatarFallback className="bg-primary/10 text-primary font-bold text-xl">{initials}</AvatarFallback>
                          </Avatar>
                        </button>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <button
                              onClick={() => setProfileModal({ provider, open: true })}
                              className="font-semibold hover:text-primary transition-colors hover:underline text-left"
                            >
                              {provider.name}
                            </button>
                            <Badge className="bg-yellow-100 text-yellow-700 border-yellow-200 text-[10px]">Pending Review</Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">{provider.email} · {provider.phone}</p>
                          <p className="text-xs text-primary font-medium mt-0.5">{provider.category}</p>
                          {provider.aadhaarNumber && (
                            <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                              <Shield className="h-3 w-3" /> Aadhaar: {provider.aadhaarNumber.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3')}
                            </p>
                          )}
                        </div>
                        <Button size="sm" variant="ghost" className="shrink-0 text-xs gap-1" onClick={() => setProfileModal({ provider, open: true })}>
                          <Eye className="h-3.5 w-3.5" /> View Full Profile
                        </Button>
                      </div>

                      {/* Bio */}
                      {provider.bio && (
                        <div className="bg-muted/50 rounded-xl p-3 mb-3">
                          <p className="text-xs text-muted-foreground">{provider.bio}</p>
                        </div>
                      )}

                      {/* Documents */}
                      <div className="mb-4">
                        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">Uploaded Documents</h4>
                        {provider.documents.length === 0 ? (
                          <p className="text-xs text-muted-foreground italic">No documents uploaded yet</p>
                        ) : (
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                            {provider.documents.map(doc => (
                              <div key={doc.id} className="border border-border rounded-xl overflow-hidden bg-white">
                                <div className="w-full aspect-[4/3] bg-muted flex items-center justify-center">
                                  {doc.url && doc.url.startsWith('data:image') ? (
                                    <img src={doc.url} alt={doc.label} className="w-full h-full object-cover" />
                                  ) : (
                                    <FileText className="h-8 w-8 text-muted-foreground" />
                                  )}
                                </div>
                                <div className="p-2 text-center">
                                  <p className="text-[10px] font-medium line-clamp-1">{doc.label}</p>
                                  <Badge className={`mt-1 text-[10px] ${
                                    doc.status === 'approved' ? 'bg-green-100 text-green-700' :
                                    doc.status === 'rejected' ? 'bg-red-100 text-red-700' :
                                    'bg-yellow-100 text-yellow-700'
                                  }`}>
                                    {doc.status}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button size="sm" className="flex-1 bg-green-600 text-white hover:bg-green-700 gap-1" onClick={() => handleApprove(provider)}>
                          <CheckCircle2 className="h-4 w-4" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="flex-1 text-destructive border-destructive/30 gap-1" onClick={() => setRejectModal({ provider, open: true })}>
                          <XCircle className="h-4 w-4" /> Reject
                        </Button>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </TabsContent>

          {/* ── All Providers Tab ── */}
          <TabsContent value="providers">
            <div className="flex gap-2 mb-4 flex-wrap">
              <div className="relative flex-1 min-w-48">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input placeholder="Search by name, email, category..." className="pl-9 bg-white text-sm" value={providerSearch} onChange={e => setProviderSearch(e.target.value)} />
              </div>
              <div className="relative">
                <select
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                  className="border border-border rounded-xl px-3 py-2 text-sm bg-white outline-none focus:ring-2 focus:ring-primary/30 appearance-none pr-8"
                >
                  <option value="all">All Status</option>
                  <option value="approved">Approved</option>
                  <option value="pending_approval">Pending</option>
                  <option value="rejected">Rejected</option>
                  <option value="suspended">Suspended</option>
                </select>
                <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
              </div>
            </div>
            <div className="text-xs text-muted-foreground mb-3">{filteredProviders.length} providers found</div>
            <div className="space-y-3">
              {filteredProviders.map(p => {
                const initials = p.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
                const earnings = getProviderEarnings(p.id)
                return (
                  <div key={p.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                    <div className="flex items-center gap-3">
                      <button onClick={() => setProfileModal({ provider: p, open: true })} className="shrink-0">
                        {p.avatar ? (
                          <img src={p.avatar} alt={`Provider ${p.name}`} className="h-11 w-11 rounded-full object-cover ring-2 ring-primary/10 hover:ring-primary transition-all" />
                        ) : (
                          <Avatar className="h-11 w-11 ring-2 ring-primary/10 hover:ring-primary transition-all">
                            <AvatarFallback className="bg-primary/10 text-primary font-bold">{initials}</AvatarFallback>
                          </Avatar>
                        )}
                      </button>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <button
                            onClick={() => setProfileModal({ provider: p, open: true })}
                            className="font-semibold text-sm hover:text-primary transition-colors hover:underline"
                          >
                            {p.name}
                          </button>
                          <Badge className={`text-[10px] border ${
                            p.status === 'approved' ? 'bg-green-100 text-green-700 border-green-200' :
                            p.status === 'rejected' ? 'bg-red-100 text-red-700 border-red-200' :
                            (p.status as string) === 'suspended' ? 'bg-gray-100 text-gray-700 border-gray-200' :
                            'bg-yellow-100 text-yellow-700 border-yellow-200'
                          }`}>
                            {p.status.replace('_', ' ')}
                          </Badge>
                          {p.flagged && <Badge className="bg-red-100 text-red-700 border-red-200 text-[10px]">Flagged</Badge>}
                        </div>
                        <p className="text-xs text-muted-foreground">{p.category} · {p.email}</p>
                        <div className="flex items-center gap-3 mt-0.5 flex-wrap">
                          {p.rating > 0 && (
                            <div className="flex items-center gap-0.5">
                              <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs">{p.rating} ({p.reviewCount})</span>
                            </div>
                          )}
                          <span className="text-xs text-muted-foreground">{p.completedJobs} jobs</span>
                          {earnings > 0 && <span className="text-xs font-semibold text-green-700 flex items-center gap-0.5"><IndianRupee className="h-3 w-3" />{earnings.toLocaleString('en-IN')}</span>}
                          {p.location.address && <span className="text-xs text-muted-foreground flex items-center gap-0.5"><MapPin className="h-3 w-3" />{p.location.address}</span>}
                        </div>
                      </div>
                      <div className="flex gap-1 shrink-0">
                        <Button size="sm" variant="ghost" className="text-xs gap-1" onClick={() => setProfileModal({ provider: p, open: true })}>
                          <Eye className="h-3.5 w-3.5" />
                        </Button>
                        {p.status === 'approved' && (
                          <Button size="sm" variant="outline" className="text-xs text-orange-600 border-orange-200 hover:bg-orange-50" onClick={() => handleSuspend(p)}>
                            Suspend
                          </Button>
                        )}
                        {(p.status as string) === 'suspended' && (
                          <Button size="sm" variant="outline" className="text-xs text-green-600 border-green-200 hover:bg-green-50" onClick={() => handleUnsuspend(p)}>
                            Reinstate
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </TabsContent>

          {/* ── Bookings Tab ── */}
          <TabsContent value="bookings">
            <div className="space-y-3">
              {bookings.slice(0, 20).map(b => (
                <div key={b.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <p className="font-semibold text-sm">{b.categoryName}</p>
                      <p className="text-xs text-muted-foreground">{b.customerName} → {b.providerName || 'Unassigned'}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5 flex items-center gap-1">
                        <MapPin className="h-3 w-3" />{b.address}
                      </p>
                    </div>
                    <Badge className={`text-[10px] border ${
                      b.status === 'completed' ? 'bg-green-100 text-green-700 border-green-200' :
                      b.status === 'cancelled' ? 'bg-red-100 text-red-700 border-red-200' :
                      b.status === 'in_progress' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                      b.status === 'confirmed' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                      'bg-yellow-100 text-yellow-700 border-yellow-200'
                    }`}>
                      {b.status.replace('_', ' ')}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{formatDate(b.scheduledAt)}</span>
                    <span className="font-semibold text-foreground">{formatCurrency(b.finalPrice)}</span>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ── Complaints Tab ── */}
          <TabsContent value="complaints">
            <div className="space-y-3">
              {complaints.length === 0 && reports.length === 0 ? (
                <div className="text-center py-16 bg-white rounded-2xl border border-border">
                  <CheckCircle2 className="h-12 w-12 text-green-400 mx-auto mb-3" />
                  <p className="font-semibold">No complaints yet</p>
                  <p className="text-sm text-muted-foreground mt-1">All systems running smoothly</p>
                </div>
              ) : (
                <>
                  {complaints.map(c => (
                    <div key={c.id} className="bg-white rounded-2xl border border-border p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-sm">{c.subject}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{formatDate(c.createdAt)}</p>
                        </div>
                        <Badge className={`text-[10px] ml-2 ${c.status === 'resolved' ? 'bg-green-100 text-green-700' : c.status === 'in_review' ? 'bg-blue-100 text-blue-700' : 'bg-yellow-100 text-yellow-700'}`}>
                          {c.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                  ))}
                  {reports.map(r => (
                    <div key={r.id} className="bg-white rounded-2xl border border-red-100 p-4 shadow-sm">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-semibold text-sm flex items-center gap-1.5"><Flag className="h-3.5 w-3.5 text-red-500" />Report: {r.reason}</p>
                          <p className="text-xs text-muted-foreground mt-0.5">{r.description}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{formatDate(r.createdAt)}</p>
                        </div>
                        <Badge className={`text-[10px] ml-2 ${r.status === 'resolved' ? 'bg-green-100 text-green-700' : r.status === 'investigating' ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-700'}`}>
                          {r.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {/* Full Provider Profile Modal */}
      <ProviderProfileModal
        provider={profileModal.provider}
        open={profileModal.open}
        onClose={() => setProfileModal({ provider: null, open: false })}
        onApprove={handleApprove}
        onReject={p => setRejectModal({ provider: p, open: true })}
        onSuspend={handleSuspend}
        onUnsuspend={handleUnsuspend}
        onDelete={handleDelete}
      />

      {/* Reject Modal */}
      <Dialog open={rejectModal.open} onOpenChange={o => setRejectModal(prev => ({ ...prev, open: o }))}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Reject Provider</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <p className="text-sm text-muted-foreground">Select a reason for rejecting <span className="font-semibold text-foreground">{rejectModal.provider?.name}</span>:</p>
            <div className="relative">
              <select
                value={rejectReason}
                onChange={e => setRejectReason(e.target.value)}
                className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 bg-white appearance-none pr-8"
              >
                <option value="">Select a reason</option>
                {REJECTION_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button variant="outline" size="sm" onClick={() => setRejectModal({ provider: null, open: false })}>Cancel</Button>
            <Button size="sm" className="bg-destructive text-white hover:bg-destructive/90" disabled={!rejectReason} onClick={handleReject}>
              Reject Provider
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default function AdminPage() {
  return <AppProvider><AdminDashboardContent /></AppProvider>
}
