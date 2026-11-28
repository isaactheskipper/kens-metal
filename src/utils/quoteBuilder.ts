import { PROJECT_TYPES } from '../data/quoteBuilder.ts'

export type QuoteState = {
  projectType: string
  otherType: string
  title: string
  quantity: string
  width: string
  height: string
  length: string
  thickness: string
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

/** Build a concise WhatsApp enquiry, omitting fields the customer left empty. */
export function buildWhatsappMessage(state: QuoteState, hasAttachments: boolean) {
  const type = PROJECT_TYPES.find((item) => item.id === state.projectType)
  const projectLabel = type?.id === 'other' && clean(state.otherType)
    ? `Other — ${clean(state.otherType)}`
    : type?.label ?? 'General enquiry'
  const dimensions = [state.width, state.height, state.length, state.thickness]
    .map(clean)
    .filter(Boolean)
    .join(' × ')

  const lines = [
    'Hello Kens Metal Industries, I would like to request a quotation for my project.',
    '',
    'PROJECT INFORMATION',
    `Project type: ${projectLabel}`,
  ]
  const add = (label: string, value: string) => {
    const cleaned = clean(value)
    if (cleaned) lines.push(`${label}: ${cleaned}`)
  }
  add('Project description', state.title)
  add('Quantity', state.quantity)
  if (dimensions) lines.push(`Dimensions: ${dimensions} mm`)
  add('Material', state.material)
  add('Finish', state.finish)
  add('Installation', state.installation)
  add('Details', state.details)

  const location = [state.county, state.town, state.siteLocation].map(clean).filter(Boolean).join(', ')
  if (location || clean(state.timeline) || state.urgent || clean(state.siteVisit)) {
    lines.push('', 'PROJECT LOCATION')
    if (location) lines.push(`Location: ${location}`)
    add('Country', state.country)
    add('Timeline', state.timeline)
    if (state.urgent) lines.push('Urgent: Yes')
    add('Site visit preferred', state.siteVisit)
  }

  const notes = clean(state.notes)
  if (notes) lines.push('', 'ADDITIONAL NOTES', notes)

  lines.push('', 'CUSTOMER INFORMATION')
  add('Name', state.name)
  add('Phone', state.phone)
  add('Email', state.email)
  add('Company', state.company)
  add('Preferred contact', state.contactMethod)

  lines.push('', `Reference files/photos to attach in WhatsApp: ${hasAttachments ? 'Yes' : 'No'}`)
  if (hasAttachments) {
    lines.push('I will attach the reference files manually in this chat.')
  }
  lines.push('', 'Please review my requirements and advise on the quotation and next steps.', '', 'Thank you.')
  return lines.join('\n')
}
