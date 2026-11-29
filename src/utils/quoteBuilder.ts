import { PROJECT_TYPES, QUOTE_WHATSAPP } from '../data/quoteBuilder.ts'

export type QuoteState = {
  projectType: string
  otherType: string
  title: string
  quantity: string
  width: string
  height: string
  length: string
  thickness: string
  method: string
  sampleQuantity: string
  material: string
  finish: string
  installation: string
  details: string
  country: string
  county: string
  town: string
  siteLocation: string
  timeline: string
  urgent: boolean
  siteVisit: string
  name: string
  phone: string
  email: string
  company: string
  contactMethod: string
  notes: string
}

export const initialQuoteState: QuoteState = {
  projectType: '',
  otherType: '',
  title: '',
  quantity: '',
  width: '',
  height: '',
  length: '',
  thickness: '',
  method: '',
  sampleQuantity: '',
  material: '',
  finish: '',
  installation: '',
  details: '',
  country: 'Kenya',
  county: '',
  town: '',
  siteLocation: '',
  timeline: '',
  urgent: false,
  siteVisit: '',
  name: '',
  phone: '',
  email: '',
  company: '',
  contactMethod: 'WhatsApp',
  notes: '',
}

export const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf']
export const MAX_FILE_BYTES = 10 * 1024 * 1024
export const MAX_FILES = 6

const clean = (value: string) => value.trim().replace(/[\r\n]+/g, ' ').replace(/\s+/g, ' ')

export function createRequestReference(now = new Date()) {
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`
  const suffix = Math.random().toString(36).slice(2, 6).toUpperCase()
  return `KM-PR-${date}-${suffix}`
}

export function validatePhone(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return 'Phone number is required.'
  const digits = trimmed.replace(/[^\d]/g, '')
  if (!/^\+?[\d\s()-]+$/.test(trimmed) || digits.length < 9 || digits.length > 15) {
    return 'Enter a valid phone number, e.g. +254 751 914171.'
  }
  return null
}

export function validateStep(step: number, state: QuoteState) {
  const errors: Record<string, string> = {}
  if (step === 0) {
    if (!state.projectType) errors.projectType = 'Select a project type to continue.'
    if (state.projectType === 'other' && !clean(state.otherType)) {
      errors.otherType = 'Tell us what kind of project you have in mind.'
    }
  }
  if (step === 1 && !clean(state.title)) {
    errors.title = 'Give the project a short description.'
  }
  if (step === 4) {
    if (!clean(state.name)) errors.name = 'Your name is required.'
    const phoneError = validatePhone(state.phone)
    if (phoneError) errors.phone = phoneError
    if (state.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(state.email.trim())) {
      errors.email = 'Enter a valid email address or leave this blank.'
    }
  }
  return errors
}

export function validateFiles(files: File[], existingCount = 0) {
  if (existingCount + files.length > MAX_FILES) {
    return { valid: [] as File[], error: `You can attach up to ${MAX_FILES} files.` }
  }
  const unsupported = files.filter((file) => !ALLOWED_FILE_TYPES.includes(file.type))
  if (unsupported.length) {
    return { valid: [] as File[], error: 'Only JPG, PNG, WebP and PDF files are supported.' }
  }
  const oversized = files.filter((file) => file.size > MAX_FILE_BYTES)
  if (oversized.length) {
    return { valid: [] as File[], error: 'Each file must be 10 MB or smaller.' }
  }
  return { valid: files, error: null }
}

export function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function projectLabel(state: QuoteState) {
  const type = PROJECT_TYPES.find((item) => item.id === state.projectType)
  return type?.id === 'other' && clean(state.otherType)
    ? `Other — ${clean(state.otherType)}`
    : type?.label ?? 'General enquiry'
}

export function hasSpec(state: QuoteState, field: string) {
  return PROJECT_TYPES.find((item) => item.id === state.projectType)?.specFields.includes(field) ?? false
}

export function sectionRows(state: QuoteState, files: File[]) {
  type Row = [string, string]
  const rows: Row[] = []
  const add = (label: string, value: string) => {
    const cleaned = clean(value)
    if (cleaned) rows.push([label, cleaned])
  }
  add('Project type', projectLabel(state))
  add('Project description', state.title)
  if (hasSpec(state, 'quantity')) add('Quantity', state.quantity)
  if (hasSpec(state, 'sampleQuantity')) add('Sample quantity', state.sampleQuantity)
  const dimensions = [state.width, state.height, state.length, state.thickness].map(clean).filter(Boolean)
  if (dimensions.length) rows.push(['Dimensions', `${dimensions.join(' × ')} mm`])
  if (hasSpec(state, 'method')) add('Preferred process', state.method)
  if (hasSpec(state, 'material')) add('Material', state.material)
  if (hasSpec(state, 'finish')) add('Finish', state.finish)
  add('Installation required', state.installation)
  if (hasSpec(state, 'details')) add('Additional specifications', state.details)
  if (state.county || state.town || state.siteLocation) {
    add('Location', [state.country, state.county, state.town, state.siteLocation].map(clean).filter(Boolean).join(', '))
  }
  add('Timeline', state.timeline)
  if (state.urgent) rows.push(['Urgent', 'Yes'])
  add('Site visit preferred', state.siteVisit)
  add('Additional notes', state.notes)
  add('Name', state.name)
  add('Phone', state.phone)
  add('Email', state.email)
  add('Company', state.company)
  add('Preferred contact', state.contactMethod)
  if (files.length) rows.push(['Reference files', files.map((file) => file.name).join(', ')])
  return rows
}

/** Short WhatsApp handoff message; the PDF carries the full specification. */
export function buildWhatsappMessage(state: QuoteState, reference: string, hasAttachments: boolean) {
  const lines = [
    `Hello Kens Metal Industries, I have prepared a project quotation request (Ref: ${reference}).`,
    `Project: ${projectLabel(state)}`,
  ]
  if (clean(state.title)) lines.push(`Description: ${clean(state.title)}`)
  if (clean(state.county) || clean(state.town)) {
    lines.push(`Location: ${[state.county, state.town].map(clean).filter(Boolean).join(', ')}`)
  }
  lines.push('I will attach the PROJECT QUOTATION REQUEST PDF with the full specification.')
  if (hasAttachments) {
    lines.push('I will also attach my reference files/photos in this chat.')
  }
  lines.push('Kindly review and advise on the quotation and next steps.')
  if (clean(state.name)) lines.push(`Thank you, ${clean(state.name)}`)
  return lines.join('\n')
}

export function buildQuoteWhatsappUrl(state: QuoteState, reference: string, hasAttachments: boolean) {
  const digits = QUOTE_WHATSAPP.replace(/\D/g, '')
  const message = buildWhatsappMessage(state, reference, hasAttachments)
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
