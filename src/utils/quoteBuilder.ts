import { PROJECT_TYPES, QUOTE_WHATSAPP } from '../data/quoteBuilder.ts'
import { KENYA_COUNTIES, COUNTY_TOWNS } from '../data/locations.ts'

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

/** Final-submit validation across every step, including structured location fields. */
export function validateAll(state: QuoteState) {
  const errors: Record<string, string> = {}
  for (const step of [0, 1, 2, 4]) Object.assign(errors, validateStep(step, state))
  if (!clean(state.county)) errors.county = 'Select a county.'
  else if (!(KENYA_COUNTIES as readonly string[]).includes(state.county)) {
    errors.county = 'Choose a county from the list.'
  }
  if (!clean(state.town)) errors.town = 'Select a town or city.'
  else if ((KENYA_COUNTIES as readonly string[]).includes(state.county)
    && !(COUNTY_TOWNS[state.county] ?? []).includes(state.town)) {
    errors.town = 'Choose a town or city in the selected county.'
  }
  return errors
}

export function firstErrorStep(errors: Record<string, string>) {
  if (errors.projectType || errors.otherType) return 0
  if (errors.title) return 1
  if (errors.county || errors.town || errors.site) return 2
  if (errors.name || errors.phone || errors.email) return 4
  return 5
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

function specificationSummary(state: QuoteState) {
  const parts: string[] = []
  const add = (label: string, value: string) => {
    const cleaned = clean(value)
    if (cleaned) parts.push(`${label}: ${cleaned}`)
  }
  if (hasSpec(state, 'method')) add('Preferred process', state.method)
  const dimensions = [state.width, state.height, state.length, state.thickness].map(clean).filter(Boolean)
  if (dimensions.length) parts.push(`Dimensions: ${dimensions.join(' × ')} mm`)
  if (hasSpec(state, 'material')) add('Material', state.material)
  if (hasSpec(state, 'finish')) add('Finish', state.finish)
  if (clean(state.installation)) parts.push(`Installation: ${clean(state.installation)}`)
  if (clean(state.timeline)) add('Timeline', state.timeline)
  if (state.urgent) parts.push('Urgent')
  return parts.join('; ')
}

/** One professional enquiry, worded for either a wa.me link or a native share sheet. */
function buildEnquiryMessage(state: QuoteState, reference: string, attached: boolean, hasAttachments: boolean) {
  const lines = [
    'Hello Kens Metal Team,',
    '',
    'I would like to request a quotation for my project.',
    '',
    `Enquiry reference: ${reference}`,
    `Project type: ${projectLabel(state)}`,
  ]
  if (clean(state.title)) lines.push(`Project description: ${clean(state.title)}`)
  const specs = specificationSummary(state)
  if (specs) lines.push(`Specifications: ${specs}`)
  if (hasSpec(state, 'quantity')) addQuantityLine(lines, 'Quantity', state.quantity)
  if (hasSpec(state, 'sampleQuantity')) addQuantityLine(lines, 'Quantity', state.sampleQuantity)
  if (state.county || state.town || state.siteLocation) {
    const parts = [state.country, state.county, state.town].map(clean).filter(Boolean)
    const site = clean(state.siteLocation)
    lines.push(`Location: ${parts.join(', ')}${site ? ` — ${site}` : ''}`)
  }
  if (clean(state.name)) lines.push(`Customer name: ${clean(state.name)}`)
  if (clean(state.phone)) lines.push(`Contact number: ${clean(state.phone)}`)
  lines.push('')
  if (attached) {
    lines.push(`I have attached the project request document (Ref: ${reference}) with the full details.`)
    if (hasAttachments) lines.push('I will attach the reference images or drawings separately.')
  } else {
    lines.push(`I have prepared a project request document (Ref: ${reference}) with additional information. I will attach it together with any relevant reference images or drawings.`)
    if (hasAttachments) lines.push('I will also attach the reference images or drawings I selected.')
  }
  lines.push('')
  lines.push('Kindly review my request and advise me on the next steps.')
  lines.push('')
  lines.push('Thank you.')
  return lines.join('\n')
}

function addQuantityLine(lines: string[], label: string, value: string) {
  const cleaned = clean(value)
  if (cleaned) lines.push(`${label}: ${cleaned}`)
}

/** wa.me fallback: the PDF is not attached by the URL, so the wording says "will attach". */
export function buildWhatsappMessage(state: QuoteState, reference: string, hasAttachments: boolean) {
  return buildEnquiryMessage(state, reference, false, hasAttachments)
}

/** Native share: the PDF file is included in the share payload. */
export function buildShareText(state: QuoteState, reference: string, hasAttachments: boolean) {
  return buildEnquiryMessage(state, reference, true, hasAttachments)
}

export function buildQuoteWhatsappUrl(state: QuoteState, reference: string, hasAttachments: boolean) {
  const digits = QUOTE_WHATSAPP.replace(/\D/g, '')
  const message = buildWhatsappMessage(state, reference, hasAttachments)
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`
}
