import React, { useEffect, useRef, useState } from 'react'
import { Item, ItemCategoryCode, User } from '../../types'
import { CATEGORIES_CONFIG } from '../../data/mockData'
import { CAMPUS_LOCATIONS, CAMPUS_LOCATION_BY_ID, getLocationLabel } from '../../data/locations'
import type { CreateItemReportInput } from '../../lib/items'
import { uploadItemImage, validateItemImageFile } from '../../lib/storage'
import Button from '../common/Button'
import CategoryBadge from '../common/CategoryBadge'
import {
  HelpCircle,
  PackagePlus,
  ShieldAlert,
  Upload,
  CheckCircle2,
  Calendar,
  Clock,
  MapPin,
  FileText,
  AlertTriangle,
  ArrowRight,
  ArrowLeft,
  Lock,
  Layers,
  Sparkles,
  Check,
  RefreshCw,
} from 'lucide-react'

export interface ReportWizardProps {
  user: User
  initialLocationId?: string
  initialFloor?: number
  onComplete: (report: CreateItemReportInput) => Promise<Item>
  onCancel: () => void
}

interface ReportDraft {
  currentStep: number
  reportType: 'Lost' | 'Found'
  categoryCode: ItemCategoryCode
  title: string
  description: string
  serialOrMark: string
  locationId: string
  locationFloor?: number
  dateStr: string
  timeWindow: string
  fileName: string
}

const REPORT_DRAFT_KEY = 'bmsce-lost-found-report-draft'

function createReportDraft(initialLocationId?: string, initialFloor?: number): ReportDraft {
  const defaultDraft: ReportDraft = {
    currentStep: 1,
    reportType: 'Lost',
    categoryCode: 'B',
    title: '',
    description: '',
    serialOrMark: '',
    locationId: CAMPUS_LOCATION_BY_ID[initialLocationId ?? ''] ? initialLocationId! : CAMPUS_LOCATIONS[0].id,
    locationFloor: initialFloor ?? CAMPUS_LOCATION_BY_ID[initialLocationId ?? '']?.floor ?? 1,
    dateStr: 'Today, 10:30 AM',
    timeWindow: 'Morning (09:00 - 12:00)',
    fileName: '',
  }

  try {
    const saved = sessionStorage.getItem(REPORT_DRAFT_KEY)
    if (!saved) return defaultDraft
    const parsed = JSON.parse(saved) as Partial<ReportDraft>
    if (
      typeof parsed !== 'object' || parsed === null ||
      typeof parsed.currentStep !== 'number' || parsed.currentStep < 1 || parsed.currentStep > 6 ||
      !CAMPUS_LOCATION_BY_ID[parsed.locationId ?? '']
    ) return defaultDraft
    return { ...defaultDraft, ...parsed }
  } catch {
    return defaultDraft
  }
}

export const ReportWizard: React.FC<ReportWizardProps> = ({
  user,
  initialLocationId,
  initialFloor,
  onComplete,
  onCancel,
}) => {
  const [draft, setDraft] = useState<ReportDraft>(() => createReportDraft(initialLocationId, initialFloor))
  const {
    currentStep, reportType, categoryCode, title, description, serialOrMark,
    locationId, locationFloor, dateStr, timeWindow, fileName,
  } = draft
  const updateDraft = <K extends keyof ReportDraft>(key: K, value: ReportDraft[K]) => {
    setDraft((previous) => ({ ...previous, [key]: value }))
  }
  const setCurrentStep = (value: number) => updateDraft('currentStep', value)
  const setReportType = (value: 'Lost' | 'Found') => updateDraft('reportType', value)
  const setCategoryCode = (value: ItemCategoryCode) => updateDraft('categoryCode', value)
  const setTitle = (value: string) => updateDraft('title', value)
  const setDescription = (value: string) => updateDraft('description', value)
  const setSerialOrMark = (value: string) => updateDraft('serialOrMark', value)
  const setLocationId = (value: string) => updateDraft('locationId', value)
  const setLocationFloor = (value: number | undefined) => updateDraft('locationFloor', value)
  const setDateStr = (value: string) => updateDraft('dateStr', value)
  const setTimeWindow = (value: string) => updateDraft('timeWindow', value)
  const setFileName = (value: string) => updateDraft('fileName', value)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null)
  const [imageError, setImageError] = useState<string | null>(null)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [uploadedImage, setUploadedImage] = useState<{ fileKey: string; path: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [generatedReportId, setGeneratedReportId] = useState<string | null>(null)
  const submitClickedRef = useRef(false)
  const isSubmittingRef = useRef(false)

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl)
      }
    }
  }, [imagePreviewUrl])

  useEffect(() => {
    try {
      sessionStorage.setItem(REPORT_DRAFT_KEY, JSON.stringify(draft))
    } catch {
      // The in-memory form remains usable when browser storage is unavailable.
    }
  }, [draft])

  const catConfig = CATEGORIES_CONFIG[categoryCode] || CATEGORIES_CONFIG.C
  const selectedLocation = CAMPUS_LOCATION_BY_ID[locationId]

  const steps = [
    { num: 1, title: 'Report Type' },
    { num: 2, title: 'Category' },
    { num: 3, title: 'Details' },
    { num: 4, title: 'Location & Time' },
    { num: 5, title: 'Evidence & Photo' },
    { num: 6, title: 'Review & Submit' },
  ]

  const clearSelectedFile = () => {
    setSelectedFile(null)
    setUploadedImage(null)
    setImageError(null)
    setFileName('')
    setImagePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return

    const validationError = validateItemImageFile(file)
    if (validationError) {
      clearSelectedFile()
      setImageError(validationError)
      return
    }

    const fileKey = `${file.name}:${file.size}:${file.lastModified}`
    if (uploadedImage && uploadedImage.fileKey !== fileKey) {
      setUploadedImage(null)
    }

    setImageError(null)
    setSelectedFile(file)
    setFileName(file.name)
    setImagePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
  }

  const submitReport = async () => {
    if (!submitClickedRef.current) return
    submitClickedRef.current = false
    if (currentStep !== 6 || isSubmittingRef.current) return

    if (!title.trim() || !description.trim() || !selectedLocation) {
      setSubmitError('Please provide a valid item title, description, and campus location.')
      return
    }

    isSubmittingRef.current = true
    setSubmitting(true)
    setSubmitError(null)

    try {
      let imagePath: string | null = null
      if (selectedFile) {
        const fileKey = `${selectedFile.name}:${selectedFile.size}:${selectedFile.lastModified}`
        if (uploadedImage && uploadedImage.fileKey === fileKey) {
          imagePath = uploadedImage.path
        } else {
          setUploadingImage(true)
          try {
            imagePath = await uploadItemImage(selectedFile, user.id)
            setUploadedImage({ fileKey, path: imagePath })
          } finally {
            setUploadingImage(false)
          }
        }
      }

      const savedItem = await onComplete({
        reportType,
        categoryCode,
        title,
        description,
        serialOrMark,
        locationId,
        floor: locationFloor ?? selectedLocation.floor,
        imagePath,
      })

      setGeneratedReportId(savedItem.id)
      try {
        sessionStorage.removeItem(REPORT_DRAFT_KEY)
      } catch {
        // Submission succeeds even if browser storage is unavailable.
      }
    } catch (error) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : 'Could not submit your report. Please try again.',
      )
    } finally {
      isSubmittingRef.current = false
      setSubmitting(false)
    }
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    void submitReport()
  }

  const handleSubmitClick = () => {
    submitClickedRef.current = true
    void submitReport()
  }

  const handleFormKeyDown = (event: React.KeyboardEvent<HTMLFormElement>) => {
    if (event.key !== 'Enter' || currentStep >= 6 || event.target instanceof HTMLTextAreaElement) return
    if (event.target instanceof HTMLButtonElement) return

    event.preventDefault()
    if (!(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement)) return

    const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(
      'input:not([type="hidden"]), select, textarea, button:not([type="submit"])',
    )).filter((control) => !control.hasAttribute('disabled') && control.offsetParent !== null)
    const currentIndex = controls.indexOf(event.target)
    const nextControl = currentIndex >= 0 ? controls[currentIndex + 1] : undefined
    if (nextControl) {
      nextControl.focus()
    } else if (currentStep !== 3 || (title.trim() && description.trim())) {
      setCurrentStep(Math.min(currentStep + 1, 6))
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-left">
      {/* Wizard Progress Bar */}
      <div className="mb-8">
        <div className="flex items-center justify-between text-xs font-semibold text-zinc-400 mb-2">
          <span>
            Step {currentStep} of {steps.length}: <strong className="text-white">{steps[currentStep - 1].title}</strong>
          </span>
          <span className="font-mono text-teal-400">
            {Math.round((currentStep / steps.length) * 100)}% Complete
          </span>
        </div>
        <div className="w-full h-2 rounded-full bg-zinc-900 overflow-hidden border border-zinc-800">
          <div
            className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300 rounded-full"
            style={{ width: `${(currentStep / steps.length) * 100}%` }}
          />
        </div>

        {/* Step Indicator Pills (Desktop) */}
        <div className="hidden sm:grid grid-cols-6 gap-2 mt-4">
          {steps.map((s) => (
            <button
              key={s.num}
              type="button"
              disabled={s.num > currentStep}
              onClick={() => setCurrentStep(s.num)}
              className={`p-2 rounded-xl text-left border transition-all ${
                s.num === currentStep
                  ? 'bg-zinc-800 border-teal-500/50 text-white'
                  : s.num < currentStep
                  ? 'bg-zinc-950 border-zinc-800 text-teal-400/90'
                  : 'bg-zinc-950/50 border-zinc-900 text-zinc-600'
              }`}
            >
              <div className="flex items-center justify-between text-[10px] font-mono mb-1">
                <span>0{s.num}</span>
                {s.num < currentStep && <Check size={11} className="text-teal-400" />}
              </div>
              <p className="text-[11px] font-semibold truncate">{s.title}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form Shell */}
      <div className="bg-zinc-900/90 border border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {generatedReportId ? (
          /* Submission Complete View */
          <div className="py-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-lg shadow-emerald-950/50 animate-in zoom-in-95">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Campus Report Successfully Filed!
            </h2>
            <div className="p-3 bg-zinc-950 border border-zinc-800 rounded-xl inline-block font-mono text-sm font-bold text-teal-300">
              Report Ref: {generatedReportId}
            </div>
            <p className="text-sm text-zinc-400 max-w-md mx-auto leading-relaxed">
              Your item report has been logged into the central BMSCE database. If matched or handed in, you will be notified.
            </p>
            <div className="pt-4 flex items-center justify-center gap-3">
              <Button variant="primary" onClick={onCancel}>
                Return to Campus Hub
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} onKeyDown={handleFormKeyDown} className="space-y-6">
            {/* STEP 1: Select Type */}
            {currentStep === 1 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Select Report Type
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Are you reporting something you misplaced or something you discovered on campus?
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div
                    onClick={() => setReportType('Lost')}
                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      reportType === 'Lost'
                        ? 'bg-amber-950/40 border-amber-500 text-white shadow-lg shadow-amber-950/30'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                        <HelpCircle size={24} />
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                        Type 01
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">I Lost Something</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Report a missing personal belonging to check against campus security desks &amp; vault intake.
                      </p>
                    </div>
                  </div>

                  <div
                    onClick={() => setReportType('Found')}
                    className={`p-6 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-4 ${
                      reportType === 'Found'
                        ? 'bg-teal-950/40 border-teal-500 text-white shadow-lg shadow-teal-950/30'
                        : 'bg-zinc-950 border-zinc-800 text-zinc-400 hover:border-zinc-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-400 flex items-center justify-center">
                        <PackagePlus size={24} />
                      </div>
                      <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                        Type 02
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white">I Found Something</h3>
                      <p className="text-xs text-zinc-400 mt-1">
                        Help return an item found on campus. You will receive handover desk instructions.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 2: Select Category (Categories A - E) */}
            {currentStep === 2 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Select Category (Categories A to E)
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Each category enforces institutional campus recovery rules and security protocols.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {(Object.keys(CATEGORIES_CONFIG) as ItemCategoryCode[]).map((code) => {
                    const cat = CATEGORIES_CONFIG[code]
                    const isSelected = categoryCode === code
                    return (
                      <div
                        key={code}
                        onClick={() => setCategoryCode(code)}
                        className={`p-4 rounded-xl border-2 transition-all cursor-pointer flex flex-col justify-between gap-3 text-left ${
                          isSelected
                            ? 'bg-zinc-800 border-teal-400 shadow-md text-white'
                            : 'bg-zinc-950 border-zinc-800/80 hover:border-zinc-700 text-zinc-400'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <CategoryBadge categoryCode={code} size="sm" />
                          {isSelected && <CheckCircle2 size={16} className="text-teal-400" />}
                        </div>
                        <div>
                          <strong className="text-sm font-bold text-zinc-100 block">
                            {cat.name}
                          </strong>
                          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                            {cat.description}
                          </p>
                        </div>
                        <div className="flex flex-wrap gap-1 text-[10px] text-zinc-500 pt-2 border-t border-zinc-800/80">
                          {cat.examples.slice(0, 3).map((ex) => (
                            <span key={ex} className="px-1.5 py-0.5 rounded bg-zinc-900 border border-zinc-800">
                              {ex}
                            </span>
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Dynamic Category Protocol Box */}
                {catConfig.warning && (
                  <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-500/30 text-rose-200 text-xs flex items-start gap-2.5 mt-3">
                    <ShieldAlert size={16} className="text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold block text-rose-300">
                        Category {categoryCode} Protocol:
                      </strong>
                      <p className="mt-0.5 text-rose-300/90">{catConfig.warning}</p>
                    </div>
                  </div>
                )}
                {catConfig.disclaimer && (
                  <div className="p-3.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-purple-200 text-xs flex items-start gap-2.5 mt-2">
                    <AlertTriangle size={16} className="text-purple-400 shrink-0 mt-0.5" />
                    <p>{catConfig.disclaimer}</p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 3: Details */}
            {currentStep === 3 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Item Title &amp; Description
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Provide accurate descriptive details to aid positive matching.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Item Name / Title <span className="text-teal-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Apple AirPods Pro in White Case, Black Titan Watch..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Detailed Description <span className="text-teal-400">*</span>
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe distinguishing marks, scratches, stickers, contents, or color patterns..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500"
                  />
                </div>

                {/* Category B Serial Number / Private Markings */}
                {(categoryCode === 'B' || categoryCode === 'A') && (
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      {categoryCode === 'B'
                        ? 'Device Serial Number / IMEI / Model Number (Private Evidence):'
                        : 'Secret / Distinctive Identifier (e.g. key count, card name):'}
                    </label>
                    <input
                      type="text"
                      value={serialOrMark}
                      onChange={(e) => setSerialOrMark(e.target.value)}
                      placeholder={
                        categoryCode === 'B'
                          ? 'e.g., Serial: H49X... or IMEI: 3589...'
                          : 'e.g., 3 Godrej keys on blue ring, SBI card holder name...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 placeholder-zinc-600 text-sm focus:outline-none focus:border-teal-500 font-mono"
                    />
                    <p className="text-[10px] text-zinc-500 mt-1">
                      This information will remain encrypted and visible strictly to authorized security officers.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* STEP 4: Location & Time */}
            {currentStep === 4 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Campus Location &amp; Time Window
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Where and when on the BMSCE campus did this incident occur?
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                    Campus Zone / Building <span className="text-teal-400">*</span>
                  </label>
                  <select
                    value={`${locationId}:${locationFloor ?? ''}`}
                    onChange={(e) => {
                      const [nextLocationId, floorValue] = e.target.value.split(':')
                      setLocationId(nextLocationId)
                      setLocationFloor(floorValue ? Number(floorValue) : undefined)
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-teal-500"
                  >
                    {CAMPUS_LOCATIONS.flatMap((loc) =>
                      loc.floors
                        ? Array.from({ length: loc.floors }, (_, index) => {
                            const floor = index + 1
                            return <option key={`${loc.id}-${floor}`} value={`${loc.id}:${floor}`}>{loc.name} · Floor {floor}</option>
                          })
                        : [<option key={loc.id} value={`${loc.id}:${loc.floor ?? ''}`}>{loc.name}</option>],
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Date &amp; Time Found / Lost
                    </label>
                    <input
                      type="text"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      placeholder="e.g., Today, 11:30 AM"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-teal-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                      Approximate Window
                    </label>
                    <select
                      value={timeWindow}
                      onChange={(e) => setTimeWindow(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-100 text-sm focus:outline-none focus:border-teal-500"
                    >
                      <option>Morning (08:00 - 11:00 AM)</option>
                      <option>Mid-Day (11:00 AM - 02:00 PM)</option>
                      <option>Afternoon (02:00 - 05:00 PM)</option>
                      <option>Evening / Post Lab (05:00 - 08:00 PM)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* STEP 5: Upload Evidence / Photo */}
            {currentStep === 5 && (
              <div className="space-y-4 animate-in fade-in">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Upload Photo / Evidence Proof
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    {catConfig.code === 'D'
                      ? 'Category D (Essentials) allows quick submission without mandatory photo upload.'
                      : catConfig.code === 'B'
                      ? 'Category B (Electronics) requires purchase proof, invoice, or device box photo.'
                      : 'Attach a clear photo or proof to expedite positive identification.'}
                  </p>
                </div>

                {/* Drag and Drop Zone */}
                <label className="border-2 border-dashed border-zinc-700 hover:border-teal-500/60 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer bg-zinc-950/60 hover:bg-zinc-950 transition-colors text-center group">
                  <div className="w-14 h-14 rounded-2xl bg-zinc-900 border border-zinc-800 text-teal-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Upload size={26} />
                  </div>
                  <span className="text-sm font-bold text-zinc-200">
                    {selectedFile ? selectedFile.name : 'Select an item photo to upload'}
                  </span>
                  <span className="text-xs text-zinc-500 mt-1">
                    Supports PNG, JPG, or WebP up to 5MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </label>

                {imageError && (
                  <div
                    role="alert"
                    className="p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2"
                  >
                    <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                    <span>{imageError}</span>
                  </div>
                )}

                {selectedFile && imagePreviewUrl && (
                  <div className="p-3 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={imagePreviewUrl}
                        alt="Selected item preview"
                        className="w-12 h-12 rounded-lg object-cover border border-zinc-800 shrink-0"
                      />
                      <div className="min-w-0 text-xs">
                        <strong className="text-zinc-200 block truncate">{selectedFile.name}</strong>
                        <span className="text-zinc-500">
                          {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB ·{' '}
                          {uploadedImage ? 'Uploaded to Storage' : 'Ready to upload on submit'}
                        </span>
                      </div>
                    </div>
                    <Button type="button" variant="ghost" size="sm" onClick={clearSelectedFile}>
                      Remove
                    </Button>
                  </div>
                )}

                {!selectedFile && fileName && (
                  <p className="text-[11px] text-amber-300/90">
                    Draft restored: please re-select &ldquo;{fileName}&rdquo; if you want to attach a photo.
                  </p>
                )}
              </div>
            )}

            {/* STEP 6: Review & Submit */}
            {currentStep === 6 && (
              <div className="space-y-4 animate-in fade-in text-xs">
                <div>
                  <h2 className="text-xl font-bold text-white tracking-tight">
                    Review Report Summary
                  </h2>
                  <p className="text-xs sm:text-sm text-zinc-400 mt-1">
                    Confirm the details before logging this case to the BMSCE Chief Security Vault.
                  </p>
                </div>

                <div className="p-4 rounded-xl bg-zinc-950 border border-zinc-800 space-y-3">
                  <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
                    <div>
                      <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider block">
                        Item Title
                      </span>
                      <strong className="text-sm text-white">{title || 'Untitled Item'}</strong>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-teal-950 text-teal-400 border border-teal-500/30">
                        {reportType}
                      </span>
                      <CategoryBadge categoryCode={categoryCode} size="sm" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-zinc-500 block">Campus Location:</span>
                      <strong className="text-zinc-200">{getLocationLabel(locationId, locationFloor ?? selectedLocation.floor)}</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Timeline:</span>
                      <strong className="text-zinc-200">{dateStr} ({timeWindow})</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Reporter Account:</span>
                      <strong className="text-zinc-200">{user.email} (Verified)</strong>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Evidence Photo:</span>
                      <strong className="text-teal-400">
                        {selectedFile
                          ? uploadingImage
                            ? `Uploading ${selectedFile.name}…`
                            : selectedFile.name
                          : 'Standard Record (No photo)'}
                      </strong>
                    </div>
                  </div>

                  {description && (
                    <div className="pt-2 border-t border-zinc-800/80">
                      <span className="text-zinc-500 block">Description:</span>
                      <p className="text-zinc-300 mt-0.5">{description}</p>
                    </div>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-zinc-950 border border-zinc-800 text-zinc-400 flex items-center gap-2">
                  <ShieldAlert size={16} className="text-teal-400 shrink-0" />
                  <span>
                    A unique Report Tracking ID will be generated upon submission.
                  </span>
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-950/50 border border-rose-500/40 text-rose-200 text-xs flex items-start gap-2.5"
                  >
                    <AlertTriangle size={16} className="text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="font-semibold block text-rose-300">Submission failed</strong>
                      <p className="mt-0.5 text-rose-200/90 leading-relaxed">{submitError}</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
              {currentStep > 1 ? (
                <Button
                  key="next-btn"
                  type="button"
                  variant="outline"
                  icon={ArrowLeft}
                  disabled={submitting}
                  onClick={() => {
                    setSubmitError(null)
                    setCurrentStep(currentStep - 1)
                  }}
                >
                  Previous
                </Button>
              ) : (
                <Button type="button" variant="ghost" onClick={onCancel}>
                  Cancel
                </Button>
              )}

              {currentStep < steps.length ? (
                <Button
                  type="button"
                  variant="primary"
                  iconRight={ArrowRight}
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={currentStep === 3 && (!title.trim() || !description.trim())}
                >
                  Next Step
                </Button>
              ) : (
                <Button
                  key="submit-btn"
                  type="button"
                  variant="primary"
                  loading={submitting}
                  disabled={submitting}
                  icon={CheckCircle2}
                  onClick={handleSubmitClick}
                >
                  Submit Official Report
                </Button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default ReportWizard
