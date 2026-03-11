'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  ArrowLeft, Upload, CheckCircle, AlertCircle, Loader2,
  FileText, Camera, Play, Trash2, ChevronRight, Shield,
  User, MapPin, Briefcase, BookOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import Navbar from '@/components/Navbar'
import BottomNav from '@/components/BottomNav'
import { AppProvider, useApp } from '@/lib/context'
import {
  getProviderByUserId, updateProvider, SERVICE_CATEGORIES,
} from '@/lib/store'
import type { Provider } from '@/lib/types'

const DOCUMENT_TYPES = [
  { id: 'id_proof', label: 'Government ID (Aadhaar/PAN/Voter ID)', required: true, icon: Shield },
  { id: 'address_proof', label: 'Address Proof (Utility Bill/Rent Agreement)', required: true, icon: MapPin },
  { id: 'certificate', label: 'Trade Certificate (Optional)', required: false, icon: BookOpen },
]

function ProviderSetupContent() {
  const { user, isLoading } = useApp()
  const router = useRouter()
  const [provider, setProvider] = useState<Provider | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Profile form
  const [category, setCategory] = useState('')
  const [bio, setBio] = useState('')
  const [phone, setPhone] = useState('')
  const [experience, setExperience] = useState('')
  const [aadhaarNumber, setAadhaarNumber] = useState('')
  const [skills, setSkills] = useState('')
  const [address, setAddress] = useState('')
  const [languages, setLanguages] = useState('')

  // Document uploads (simulated – in real app use Cloudinary)
  const [documents, setDocuments] = useState<Record<string, { name: string; preview: string; status: string }>>({})
  const [portfolioPhotos, setPortfolioPhotos] = useState<string[]>([])

  useEffect(() => {
    if (!isLoading && !user) { router.push('/auth/login'); return }
    if (!isLoading && user && user.role !== 'provider') { router.push('/dashboard'); return }
    if (user) {
      const p = getProviderByUserId(user.id)
      setProvider(p)
      if (p) {
        setCategory(p.categoryId)
        setBio(p.bio)
        setPhone(p.phone)
        setSkills(p.skills.join(', '))
        setAddress(p.location.address)
        setLanguages(p.languages.join(', '))
        setExperience(String(p.experienceYears || ''))
        setAadhaarNumber(p.aadhaarNumber || '')
        // Load documents from provider.documents
        const docMap: Record<string, { name: string; preview: string; status: string }> = {}
        p.documents.forEach(d => {
          docMap[d.type] = { name: d.label, preview: d.url, status: d.status }
        })
        setDocuments(docMap)
        setPortfolioPhotos(p.portfolio.filter(x => x.type === 'photo').map(x => x.url))
      }
    }
  }, [user, isLoading, router])

  const handleFileUpload = (docType: string, file: File) => {
    // Simulate upload – in real app, upload to Cloudinary
    const reader = new FileReader()
    reader.onload = (e) => {
      setDocuments(prev => ({
        ...prev,
        [docType]: { name: file.name, preview: e.target?.result as string, status: 'pending' }
      }))
    }
    reader.readAsDataURL(file)
  }

  const handlePhotoUpload = (file: File) => {
    if (portfolioPhotos.length >= 8) return
    const reader = new FileReader()
    reader.onload = (e) => {
      setPortfolioPhotos(prev => [...prev, e.target?.result as string])
    }
    reader.readAsDataURL(file)
  }

  const handleSaveProfile = async () => {
    if (!provider || !category) return
    setSaving(true)
    await new Promise(r => setTimeout(r, 800))
    const updatedDocs = Object.entries(documents).map(([type, d]) => ({
      id: 'doc_' + type,
      type: type as 'id_proof' | 'address_proof' | 'certificate',
      label: DOCUMENT_TYPES.find(dt => dt.id === type)?.label || type,
      url: d.preview,
      status: d.status as 'pending' | 'approved' | 'rejected',
      uploadedAt: new Date().toISOString(),
    }))
    const updatedPortfolio = portfolioPhotos.map((url, i) => ({
      id: 'ph_' + i,
      type: 'photo' as const,
      url,
      caption: 'Work photo ' + (i + 1),
      uploadedAt: new Date().toISOString(),
    }))
    updateProvider(provider.id, {
      categoryId: category,
      category: SERVICE_CATEGORIES.find(c => c.id === category)?.name || category,
      bio,
      phone,
      location: { ...provider.location, address },
      skills: skills.split(',').map(s => s.trim()).filter(Boolean),
      languages: languages.split(',').map(l => l.trim()).filter(Boolean),
      documents: updatedDocs,
      portfolio: updatedPortfolio,
      aadhaarNumber: aadhaarNumber.replace(/\s/g, ''),
      experienceYears: experience ? parseInt(experience) : undefined,
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
  if (!user || !provider) return null

  const uploadedDocCount = Object.keys(documents).length
  const requiredDocCount = DOCUMENT_TYPES.filter(d => d.required).length
  const allRequiredUploaded = DOCUMENT_TYPES.filter(d => d.required).every(d => !!documents[d.id])

  return (
    <div className="min-h-screen bg-background pb-bottom-nav md:pb-0">
      <Navbar />
      <main className="max-w-2xl mx-auto px-4 py-6">
        <Link href="/provider/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-extrabold">Provider Profile Setup</h1>
          <p className="text-sm text-muted-foreground mt-1">Complete your profile and upload documents for verification</p>
        </div>

        {/* Progress */}
        <div className="bg-white rounded-2xl border border-border p-4 mb-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-semibold">Verification Progress</span>
            <Badge className={
              provider.status === 'approved' ? 'bg-green-100 text-green-700 border-green-200' :
              provider.status === 'rejected' ? 'bg-red-100 text-red-700 border-red-200' :
              'bg-yellow-100 text-yellow-700 border-yellow-200'
            }>
              {provider.status === 'approved' ? 'Verified' : provider.status === 'rejected' ? 'Rejected' : 'Under Review'}
            </Badge>
          </div>
          <div className="space-y-2">
            {[
              { label: 'Profile Information', done: !!category && !!bio },
              { label: 'Required Documents', done: allRequiredUploaded },
              { label: 'Portfolio Photos', done: portfolioPhotos.length >= 2 },
            ].map(item => (
              <div key={item.label} className="flex items-center gap-2.5">
                <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 ${item.done ? 'bg-green-500' : 'bg-muted'}`}>
                  {item.done ? <CheckCircle className="h-3 w-3 text-white" /> : <span className="w-1.5 h-1.5 rounded-full bg-muted-foreground/40" />}
                </div>
                <span className={`text-xs ${item.done ? 'text-foreground' : 'text-muted-foreground'}`}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        {saved && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-3 mb-4 flex items-center gap-2 text-green-700 text-sm">
            <CheckCircle className="h-4 w-4" /> Profile saved successfully!
          </div>
        )}

        <Tabs defaultValue="profile">
          <TabsList className="grid grid-cols-3 mb-5">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="documents">Documents</TabsTrigger>
            <TabsTrigger value="portfolio">Portfolio</TabsTrigger>
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-4">
            <div className="bg-white rounded-2xl border border-border p-5 space-y-4">
              <h3 className="font-semibold flex items-center gap-2"><User className="h-4 w-4 text-primary" /> Basic Information</h3>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Service Category *</Label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value)}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/30 bg-white"
                >
                  <option value="">Select a category</option>
                  {SERVICE_CATEGORIES.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Phone Number *</Label>
                <Input placeholder="+91 9876543210" className="text-sm" value={phone} onChange={e => setPhone(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium flex items-center gap-1.5">
                  <Shield className="h-3.5 w-3.5 text-primary" />
                  Aadhaar Number *
                </Label>
                <Input
                  placeholder="XXXX XXXX XXXX"
                  className="text-sm font-mono tracking-wider"
                  maxLength={14}
                  value={aadhaarNumber.replace(/(\d{4})(?=\d)/g, '$1 ').trim()}
                  onChange={e => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 12)
                    setAadhaarNumber(digits)
                  }}
                />
                <p className="text-[10px] text-muted-foreground">Your Aadhaar number is encrypted and only visible to admin for verification.</p>
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Years of Experience</Label>
                <Input type="number" placeholder="5" min="0" max="50" className="text-sm" value={experience} onChange={e => setExperience(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Service Area / Address</Label>
                <Input placeholder="Your work location / city" className="text-sm" value={address} onChange={e => setAddress(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Skills (comma-separated)</Label>
                <Input placeholder="Wiring, Switchboard, CCTV, Solar" className="text-sm" value={skills} onChange={e => setSkills(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Languages Spoken</Label>
                <Input placeholder="Hindi, English, Punjabi" className="text-sm" value={languages} onChange={e => setLanguages(e.target.value)} />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-medium">Professional Bio *</Label>
                <textarea
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Describe your expertise, experience, and what makes you the best choice..."
                  rows={4}
                  className="w-full border border-border rounded-xl px-3 py-2.5 text-sm resize-none outline-none focus:ring-2 focus:ring-primary/30"
                />
                <p className="text-[10px] text-muted-foreground">{bio.length}/300 characters</p>
              </div>
            </div>

            <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleSaveProfile} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Profile
            </Button>
          </TabsContent>

          {/* Documents Tab */}
          <TabsContent value="documents" className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
              <p className="font-semibold">Document Requirements</p>
              <p className="mt-0.5">Upload clear photos or scans. Accepted: JPG, PNG, PDF. Max 10MB per file. Documents are reviewed by admin before your account is activated.</p>
            </div>

            {DOCUMENT_TYPES.map(docType => {
              const uploaded = documents[docType.id]
              const Icon = docType.icon
              return (
                <div key={docType.id} className="bg-white rounded-2xl border border-border p-5">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-2">
                      <Icon className="h-5 w-5 text-primary mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-semibold">{docType.label}</p>
                        {docType.required && <Badge className="mt-1 bg-red-50 text-red-600 border-red-200 text-[10px]">Required</Badge>}
                      </div>
                    </div>
                    {uploaded && (
                      <Badge className={
                        uploaded.status === 'approved' ? 'bg-green-100 text-green-700 border-green-200 text-[10px]' :
                        uploaded.status === 'rejected' ? 'bg-red-100 text-red-700 border-red-200 text-[10px]' :
                        'bg-yellow-100 text-yellow-700 border-yellow-200 text-[10px]'
                      }>
                        {uploaded.status === 'approved' ? 'Approved' : uploaded.status === 'rejected' ? 'Rejected' : 'Under Review'}
                      </Badge>
                    )}
                  </div>

                  {uploaded ? (
                    <div className="flex items-center gap-3">
                      <div className="w-16 h-16 rounded-xl bg-muted overflow-hidden border border-border">
                        {uploaded.preview.startsWith('data:image') ? (
                          <img src={uploaded.preview} alt="Document" className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            <FileText className="h-6 w-6 text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-medium truncate">{uploaded.name}</p>
                        <p className="text-[10px] text-muted-foreground mt-0.5">Uploaded</p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="text-destructive hover:bg-destructive/10"
                        onClick={() => setDocuments(prev => { const n = {...prev}; delete n[docType.id]; return n })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
              ) : (
                <div
                  className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl py-10 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all"
                  onClick={() => document.getElementById('portfolio-empty-input')?.click()}
                >
                  <Camera className="h-10 w-10 text-muted-foreground mb-3" />
                  <span className="text-sm font-medium text-muted-foreground">Click to upload work photos</span>
                  <span className="text-xs text-muted-foreground mt-1">Up to 8 photos — JPG, PNG supported</span>
                  <input
                    id="portfolio-empty-input"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={e => {
                      Array.from(e.target.files || []).slice(0, 8).forEach(f => handlePhotoUpload(f))
                      e.target.value = ''
                    }}
                  />
                </div>
                  )}
                </div>
              )
            })}

            <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleSaveProfile} disabled={saving || !allRequiredUploaded}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {allRequiredUploaded ? 'Submit for Verification' : `Upload ${requiredDocCount - uploadedDocCount} more required document(s)`}
            </Button>
          </TabsContent>

          {/* Portfolio Tab */}
          <TabsContent value="portfolio" className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-xs text-blue-800">
              <p className="font-semibold">Portfolio Requirements</p>
              <p className="mt-0.5">Upload 2-8 photos of your work. These help customers trust and choose you. Videos up to 30 seconds are also supported.</p>
            </div>

            <div className="bg-white rounded-2xl border border-border p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-sm">Work Photos ({portfolioPhotos.length}/8)</h3>
                {portfolioPhotos.length < 8 && (
                  <div className="relative">
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-xs gap-1"
                      onClick={() => document.getElementById('portfolio-add-input')?.click()}
                      type="button"
                    >
                      <Upload className="h-3.5 w-3.5" /> Add Photo
                    </Button>
                    <input
                      id="portfolio-add-input"
                      type="file"
                      accept="image/*"
                      multiple
                      className="sr-only"
                      onChange={e => {
                        Array.from(e.target.files || []).slice(0, 8 - portfolioPhotos.length).forEach(f => handlePhotoUpload(f))
                        e.target.value = ''
                      }}
                    />
                  </div>
                )}
              </div>

              {portfolioPhotos.length === 0 ? (
                <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl py-10 cursor-pointer hover:border-primary/40 hover:bg-primary/5 transition-all">
                  <Camera className="h-10 w-10 text-muted-foreground mb-3" />
                  <span className="text-sm font-medium text-muted-foreground">Upload work photos</span>
                  <span className="text-xs text-muted-foreground mt-1">Show customers your best work</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={e => {
                      Array.from(e.target.files || []).slice(0, 8).forEach(f => handlePhotoUpload(f))
                    }}
                  />
                </label>
              ) : (
                <div className="grid grid-cols-3 gap-2">
                  {portfolioPhotos.map((url, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden border border-border group">
                      <img src={url} alt={`Work ${i + 1}`} className="w-full h-full object-cover" />
                      <button
                        className="absolute top-1 right-1 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => setPortfolioPhotos(prev => prev.filter((_, idx) => idx !== i))}
                      >
                        <Trash2 className="h-3 w-3 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Button className="w-full bg-primary text-white hover:bg-primary/90" onClick={handleSaveProfile} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              Save Portfolio
            </Button>
          </TabsContent>
        </Tabs>
      </main>
      <BottomNav />
    </div>
  )
}

export default function ProviderSetupPage() {
  return <AppProvider><ProviderSetupContent /></AppProvider>
}
