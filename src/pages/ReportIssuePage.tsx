import { useRef, useState, type ChangeEvent, type DragEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  Building2,
  CheckCircle2,
  ImagePlus,
  Loader2,
  MapPin,
  RotateCcw,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { CategoryIllustration } from '../assets/illustrations'
import { BloopMascot } from '../components/BloopMascot'
import { CategoryIcon } from '../components/CategoryIcon'
import { CategoryBadge, PriorityBadge, StatusBadge } from '../components/StatusBadge'
import { useBloop } from '../hooks/useBloopStore'
import { AppLayout } from '../layouts/AppLayout'
import {
  CAMPUS_BUILDINGS,
  CATEGORIES,
  CATEGORY_META,
  PRIORITIES,
} from '../utils/constants'
import { cn } from '../utils/formatters'
import type { CampusIssue, IssueCategory, IssuePriority } from '../utils/types'

interface FormErrors {
  title?: string
  description?: string
  category?: string
  building?: string
  location?: string
  image?: string
}

export function ReportIssuePage() {
  const { addIssue, pushToast } = useBloop()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<IssueCategory | ''>('Classroom')
  const [building, setBuilding] = useState(CAMPUS_BUILDINGS[0])
  const [location, setLocation] = useState('')
  const [priority, setPriority] = useState<IssuePriority>('Medium')
  const [imageUrl, setImageUrl] = useState<string | undefined>(undefined)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imageName, setImageName] = useState<string>('')
  const [isDragging, setIsDragging] = useState(false)
  const [errors, setErrors] = useState<FormErrors>({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submittedIssue, setSubmittedIssue] = useState<CampusIssue | null>(null)

  const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

  const processFile = (file: File) => {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Please pick a JPG, PNG, WebP, or GIF image.',
      }))
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        image: 'That photo is larger than 5 MB. Please choose a smaller image.',
      }))
      return
    }
    const reader = new FileReader()
    reader.onload = () => {
      setImageUrl(typeof reader.result === 'string' ? reader.result : undefined)
      setImageFile(file)
      setImageName(file.name)
      setErrors((prev) => ({ ...prev, image: undefined }))
    }
    reader.onerror = () => {
      setErrors((prev) => ({
        ...prev,
        image: 'Could not read this file. Try uploading another photo.',
      }))
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) processFile(file)
  }

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
    const file = e.dataTransfer.files?.[0]
    if (file) processFile(file)
  }

  const validate = (): boolean => {
    const next: FormErrors = {}
    if (!title.trim() || title.trim().length < 6) {
      next.title = 'Give your report a short, clear title (at least 6 characters).'
    }
    if (!category) {
      next.category = 'Pick the category that best matches this issue.'
    }
    if (!building) {
      next.building = 'Choose a campus building.'
    }
    if (!location.trim() || location.trim().length < 3) {
      next.location = 'Add a room number, floor, or nearby landmark.'
    }
    if (!description.trim() || description.trim().length < 15) {
      next.description = 'Add a quick description (at least 15 characters) so staff can find it easily.'
    }
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!validate()) {
      pushToast({
        title: 'Almost there!',
        message: 'Please fix the highlighted fields before submitting.',
        variant: 'warning',
      })
      return
    }
    setIsSubmitting(true)
    const created = await addIssue({
      title,
      description,
      category: category as IssueCategory,
      building,
      location,
      priority,
      imageUrl,
      imageFile,
    })
    setIsSubmitting(false)
    if (created) {
      setSubmittedIssue(created)
    }
  }

  const handleReset = () => {
    setTitle('')
    setDescription('')
    setCategory('Classroom')
    setBuilding(CAMPUS_BUILDINGS[0])
    setLocation('')
    setPriority('Medium')
    setImageUrl(undefined)
    setImageFile(null)
    setImageName('')
    setErrors({})
    setSubmittedIssue(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (submittedIssue) {
    return (
      <AppLayout mode="student">
        <div className="max-w-2xl mx-auto py-8 sm:py-12 animate-pop-in">
          <div className="relative bg-white rounded-[32px] border border-[#ECE9F6] shadow-[0_20px_50px_-20px_rgba(117,88,245,0.22)] p-7 sm:p-10 text-center overflow-hidden">
            {/* Confetti accents + celebrating BLOOP mascot */}
            <div className="relative flex items-center justify-center mb-4">
              <span
                className="absolute w-3 h-3 rounded-full bg-[#FFD166]"
                style={{
                  animation: 'confettiPop 1s ease-out forwards',
                  ['--tx' as string]: '-58px',
                  ['--ty' as string]: '-36px',
                }}
              />
              <span
                className="absolute w-3 h-3 rounded-full bg-[#FF78A8]"
                style={{
                  animation: 'confettiPop 1s ease-out 0.06s forwards',
                  ['--tx' as string]: '62px',
                  ['--ty' as string]: '-34px',
                }}
              />
              <span
                className="absolute w-2.5 h-2.5 rounded-sm bg-[#4C8DFF]"
                style={{
                  animation: 'confettiPop 1.05s ease-out 0.1s forwards',
                  ['--tx' as string]: '-68px',
                  ['--ty' as string]: '18px',
                }}
              />
              <span
                className="absolute w-2.5 h-2.5 rounded-sm bg-[#38B87E]"
                style={{
                  animation: 'confettiPop 1.05s ease-out 0.08s forwards',
                  ['--tx' as string]: '70px',
                  ['--ty' as string]: '20px',
                }}
              />
              <BloopMascot mood="celebrating" size="xl" label="BLOOP mascot celebrating your report" />
            </div>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9FAF2] border border-[#BDEFD7] text-[#1B7B50] text-xs font-bold mb-3">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Ticket {submittedIssue.code} submitted
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl text-[#25233B]">
              Bloop! Your report is on the way.
            </h1>
            <p className="text-sm sm:text-base text-[#666380] mt-2.5 max-w-md mx-auto leading-relaxed">
              Thanks for helping keep campus in great shape! You can follow every status update and
              resolution note right inside My Reports.
            </p>

            {/* Compact summary */}
            <div className="mt-7 rounded-2xl bg-[#F8F7FC] border border-[#ECE9F6] p-4 text-left flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="w-full sm:w-28 h-24 sm:h-20 rounded-xl overflow-hidden shrink-0 border border-[#ECE9F6]">
                {submittedIssue.imageUrl ? (
                  <img
                    src={submittedIssue.imageUrl}
                    alt={submittedIssue.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <CategoryIllustration category={submittedIssue.category} />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <CategoryBadge category={submittedIssue.category} />
                  <StatusBadge status={submittedIssue.status} size="xs" />
                </div>
                <p className="font-display font-bold text-sm text-[#242238] truncate">
                  {submittedIssue.title}
                </p>
                <p className="text-xs text-[#65627C] mt-0.5 truncate">
                  {submittedIssue.building} · {submittedIssue.location}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Link
                to="/track"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#7558F5] hover:bg-[#5C3EE0] text-white font-display font-bold text-sm shadow-[var(--shadow-glow-purple)] transition-all"
              >
                Track My Issue
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-[#F8F7FC] hover:bg-[#EFEAFF] text-[#242238] hover:text-[#5234D6] border border-[#E4DFF5] font-display font-bold text-sm transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Report Another
              </button>
            </div>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout mode="student">
      <div className="space-y-6 animate-slide-up">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFEAFF] text-[#5234D6] text-[11px] font-bold mb-2">
              <Sparkles className="w-3 h-3" />
              Quick Report
            </span>
            <h1 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-[#25233B]">
              Report a campus issue
            </h1>
            <p className="text-sm text-[#666380] mt-1">
              Keep it quick and clear. Add a photo if you have one—we’ll take it from there.
            </p>
          </div>
          <Link
            to="/track"
            className="text-xs sm:text-sm font-bold text-[#7558F5] hover:text-[#5C3EE0]"
          >
            Already reported? Check status →
          </Link>
        </div>

        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Form Column */}
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-8 bg-white rounded-[28px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] p-5 sm:p-7 space-y-6"
          >
            {/* Issue Title */}
            <div>
              <label
                htmlFor="issue-title"
                className="block font-display font-bold text-sm text-[#242238] mb-2"
              >
                Issue title <span className="text-[#FF5D8F]">*</span>
              </label>
              <input
                id="issue-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }))
                }}
                placeholder="e.g. Broken ceiling fan in Room 204"
                maxLength={90}
                className={cn(
                  'w-full rounded-2xl border px-4 py-3 text-sm text-[#242238] placeholder:text-[#9692AD] outline-none transition-all bg-[#FAF9FD] focus:bg-white',
                  errors.title
                    ? 'border-[#FF5D8F] ring-2 ring-[#FF5D8F]/15'
                    : 'border-[#E5E1F3] focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15',
                )}
              />
              <div className="flex items-start justify-between gap-2 mt-1.5">
                {errors.title ? (
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-[#D6366C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.title}
                  </p>
                ) : (
                  <span className="text-[11px] text-[#8C88A4]">Short &amp; specific works best</span>
                )}
                <span className="text-[11px] text-[#8C88A4] shrink-0">{title.length}/90</span>
              </div>
            </div>

            {/* Category Picker */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-display font-bold text-sm text-[#242238]">
                  Category <span className="text-[#FF5D8F]">*</span>
                </span>
                {errors.category && (
                  <span className="text-xs font-medium text-[#D6366C]">{errors.category}</span>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {CATEGORIES.map((cat) => {
                  const meta = CATEGORY_META[cat]
                  const selected = category === cat
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        setCategory(cat)
                        if (errors.category) setErrors((p) => ({ ...p, category: undefined }))
                      }}
                      className={cn(
                        'p-3 rounded-2xl border text-left transition-all cursor-pointer flex flex-col gap-2',
                        selected
                          ? 'bg-white ring-2 ring-[#7558F5] border-[#7558F5] shadow-sm'
                          : 'bg-[#FAF9FD] border-[#ECE9F6] hover:bg-white hover:border-[#D7CCFF]',
                      )}
                    >
                      <div
                        className="w-8 h-8 rounded-xl flex items-center justify-center"
                        style={{ backgroundColor: meta.softBg, color: meta.color }}
                      >
                        <CategoryIcon category={cat} className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-display font-bold text-xs text-[#242238]">{cat}</div>
                        <div className="text-[10px] text-[#7A7694] line-clamp-1 mt-0.5">
                          {meta.description}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Location Grid */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="issue-building"
                  className="block font-display font-bold text-sm text-[#242238] mb-2"
                >
                  Campus building <span className="text-[#FF5D8F]">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-[#7558F5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    id="issue-building"
                    value={building}
                    onChange={(e) => setBuilding(e.target.value)}
                    className="w-full rounded-2xl border border-[#E5E1F3] bg-[#FAF9FD] focus:bg-white pl-10 pr-4 py-3 text-sm text-[#242238] outline-none focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15"
                  >
                    {CAMPUS_BUILDINGS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="issue-location"
                  className="block font-display font-bold text-sm text-[#242238] mb-2"
                >
                  Room / exact spot <span className="text-[#FF5D8F]">*</span>
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-[#FF78A8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="issue-location"
                    type="text"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value)
                      if (errors.location) setErrors((p) => ({ ...p, location: undefined }))
                    }}
                    placeholder="e.g. Room 302, near window row"
                    className={cn(
                      'w-full rounded-2xl border bg-[#FAF9FD] focus:bg-white pl-10 pr-4 py-3 text-sm text-[#242238] placeholder:text-[#9692AD] outline-none transition-all',
                      errors.location
                        ? 'border-[#FF5D8F] ring-2 ring-[#FF5D8F]/15'
                        : 'border-[#E5E1F3] focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15',
                    )}
                  />
                </div>
                {errors.location && (
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-[#D6366C] mt-1.5">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.location}
                  </p>
                )}
              </div>
            </div>

            {/* Priority */}
            <div>
              <span className="block font-display font-bold text-sm text-[#242238] mb-2">
                How urgent is it?
              </span>
              <div className="inline-flex w-full sm:w-auto p-1 rounded-2xl bg-[#F4F2FA] border border-[#ECE9F6] gap-1">
                {PRIORITIES.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    className={cn(
                      'flex-1 sm:flex-initial min-h-[42px] px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer',
                      priority === p
                        ? 'bg-white text-[#242238] shadow-xs'
                        : 'text-[#65627C] hover:text-[#242238]',
                    )}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="issue-desc"
                className="block font-display font-bold text-sm text-[#242238] mb-2"
              >
                Detailed description <span className="text-[#FF5D8F]">*</span>
              </label>
              <textarea
                id="issue-desc"
                rows={4}
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value)
                  if (errors.description) setErrors((p) => ({ ...p, description: undefined }))
                }}
                placeholder="Tell us what you noticed, when it happens, and whether it affects classes or safety..."
                maxLength={500}
                className={cn(
                  'w-full rounded-2xl border px-4 py-3 text-sm text-[#242238] placeholder:text-[#9692AD] outline-none transition-all resize-none bg-[#FAF9FD] focus:bg-white',
                  errors.description
                    ? 'border-[#FF5D8F] ring-2 ring-[#FF5D8F]/15'
                    : 'border-[#E5E1F3] focus:border-[#7558F5] focus:ring-2 focus:ring-[#7558F5]/15',
                )}
              />
              <div className="flex items-start justify-between gap-2 mt-1.5">
                {errors.description ? (
                  <p className="inline-flex items-center gap-1 text-xs font-medium text-[#D6366C]">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    {errors.description}
                  </p>
                ) : (
                  <span className="text-[11px] text-[#8C88A4]">
                    Helpful details speed up the repair crew
                  </span>
                )}
                <span className="text-[11px] text-[#8C88A4] shrink-0">{description.length}/500</span>
              </div>
            </div>

            {/* Image Upload */}
            <div>
              <span className="block font-display font-bold text-sm text-[#242238] mb-2">
                Add a photo <span className="text-[#8C88A4] font-medium">(optional)</span>
              </span>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange}
                className="hidden"
                id="issue-photo-input"
              />

              {imageUrl ? (
                <div className="rounded-2xl border border-[#ECE9F6] bg-[#FAF9FD] p-3 flex flex-col sm:flex-row items-center gap-4">
                  <img
                    src={imageUrl}
                    alt="Uploaded preview"
                    className="w-full sm:w-36 h-32 sm:h-24 rounded-xl object-cover border border-[#ECE9F6]"
                  />
                  <div className="flex-1 min-w-0 text-center sm:text-left">
                    <p className="font-display font-bold text-sm text-[#242238] truncate">
                      {imageName || 'Uploaded photo'}
                    </p>
                    <p className="text-xs text-[#2AA871] font-semibold mt-0.5 inline-flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Ready to attach
                    </p>
                    <div className="mt-3 flex flex-wrap justify-center sm:justify-start gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-white border border-[#E5E1F3] text-[#242238] hover:border-[#7558F5] hover:text-[#7558F5] cursor-pointer"
                      >
                        Change photo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setImageUrl(undefined)
                          setImageFile(null)
                          setImageName('')
                          if (fileInputRef.current) fileInputRef.current.value = ''
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-[#FFF0F4] text-[#C52E64] hover:bg-[#FFE0EA] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDragging(true)
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      fileInputRef.current?.click()
                    }
                  }}
                  className={cn(
                    'rounded-2xl border-2 border-dashed p-6 sm:p-8 text-center transition-all cursor-pointer',
                    isDragging
                      ? 'border-[#7558F5] bg-[#EFEAFF]/60 scale-[1.01]'
                      : 'border-[#DDD8EE] bg-[#FAF9FD] hover:border-[#7558F5] hover:bg-[#EFEAFF]/30',
                  )}
                >
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EFEAFF] text-[#7558F5] flex items-center justify-center mb-3">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                  <p className="font-display font-bold text-sm text-[#242238]">
                    Drop a photo here, or <span className="text-[#7558F5]">browse files</span>
                  </p>
                  <p className="text-xs text-[#7A7694] mt-1">PNG, JPG, or WebP up to 5 MB</p>
                </div>
              )}
              {errors.image && (
                <p className="inline-flex items-center gap-1 text-xs font-medium text-[#D6366C] mt-1.5">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  {errors.image}
                </p>
              )}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-3 border-t border-[#F0EDF8]">
              <button
                type="button"
                onClick={handleReset}
                className="px-5 py-3 rounded-2xl text-sm font-bold text-[#65627C] hover:bg-[#F4F2FA] hover:text-[#242238] transition-colors cursor-pointer"
              >
                Clear form
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="min-h-[46px] inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-[#7558F5] hover:bg-[#5C3EE0] text-white font-display font-bold text-sm shadow-[var(--shadow-glow-purple)] disabled:opacity-70 transition-all cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting report...
                  </>
                ) : (
                  <>
                    Submit Report
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Live Preview Sidebar */}
          <div className="lg:col-span-4 space-y-4 lg:sticky lg:top-6">
            <div className="bg-white rounded-[26px] border border-[#ECE9F6] shadow-[var(--shadow-soft)] overflow-hidden">
              <div className="px-5 py-3.5 border-b border-[#F0EDF8] flex items-center justify-between">
                <span className="font-display font-bold text-xs uppercase tracking-wider text-[#7558F5]">
                  Live card preview
                </span>
                <StatusBadge status="Pending" size="xs" />
              </div>
              <div className="h-36 w-full bg-[#F8F7FC] overflow-hidden">
                {imageUrl ? (
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                ) : (
                  <CategoryIllustration category={(category || 'Other') as IssueCategory} />
                )}
              </div>
              <div className="p-5 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <CategoryBadge category={(category || 'Other') as IssueCategory} />
                  <PriorityBadge priority={priority} />
                </div>
                <h3 className="font-display font-bold text-base text-[#242238] leading-snug">
                  {title.trim() || 'Your issue title will appear here'}
                </h3>
                <p className="text-xs text-[#65627C] leading-relaxed line-clamp-3">
                  {description.trim() ||
                    'Add a short description so students and campus maintenance know exactly what needs fixing.'}
                </p>
                <div className="pt-2 border-t border-[#F0EDF8] flex items-center gap-1.5 text-xs text-[#65627C]">
                  <MapPin className="w-3.5 h-3.5 text-[#7558F5] shrink-0" />
                  <span className="truncate">
                    {building} · {location.trim() || 'Room / spot'}
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-[26px] bg-gradient-to-br from-[#F2EEFF] to-[#EEF4FF] border border-[#DDD4FF] p-5 flex items-start gap-3.5">
              <BloopMascot mood="encouraging" size="sm" animate={false} />
              <div>
                <h3 className="font-display font-bold text-sm text-[#3F28A8] mb-1.5">
                  Tips for faster fixes
                </h3>
                <ul className="space-y-1 text-xs text-[#524682] leading-relaxed">
                  <li>• Share the exact room or landmark.</li>
                  <li>• Snap a clear photo in context.</li>
                  <li>• Use High priority for safety blockers.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  )
}

