import type { ActivityItem, Enquiry, EnquiryFile, EnquiryNote, FollowUp } from './types.ts'

const KEYS = {
  enquiries: 'kens-metal-dev-enquiries',
  files: 'kens-metal-dev-files',
  notes: 'kens-metal-dev-notes',
  followUps: 'kens-metal-dev-followups',
  activity: 'kens-metal-dev-activity',
} as const

function storage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function readCollection<T>(key: keyof typeof KEYS): T[] {
  const store = storage()
  if (!store) return []
  try {
    const raw = store.getItem(KEYS[key])
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed as T[] : []
  } catch {
    return []
  }
}

export function writeCollection<T>(key: keyof typeof KEYS, value: T[]) {
  const store = storage()
  if (!store) throw new Error('Local storage is unavailable in this browser.')
  store.setItem(KEYS[key], JSON.stringify(value))
}

export function clearDevData() {
  const store = storage()
  if (!store) return
  Object.values(KEYS).forEach((key) => store.removeItem(key))
}

export function readEnquiries() { return readCollection<Enquiry>('enquiries') }
export function writeEnquiries(value: Enquiry[]) { writeCollection('enquiries', value) }
export function readFiles() { return readCollection<EnquiryFile>('files') }
export function writeFiles(value: EnquiryFile[]) { writeCollection('files', value) }
export function readNotes() { return readCollection<EnquiryNote>('notes') }
export function writeNotes(value: EnquiryNote[]) { writeCollection('notes', value) }
export function readFollowUps() { return readCollection<FollowUp>('followUps') }
export function writeFollowUps(value: FollowUp[]) { writeCollection('followUps', value) }
export function readActivity() { return readCollection<ActivityItem>('activity') }
export function writeActivity(value: ActivityItem[]) { writeCollection('activity', value) }

export function nextDevReference(existing: Enquiry[], now = new Date()) {
  const year = now.getFullYear()
  const used = existing
    .map((item) => /^KM-(\d{4})-(\d+)$/.exec(item.reference))
    .filter((match): match is RegExpExecArray => match !== null && match[1] === String(year))
    .map((match) => Number(match[2]))
  const next = Math.max(0, ...used) + 1
  return `KM-${year}-${String(next).padStart(5, '0')}`
}

export function blobToBase64(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = String(reader.result)
      resolve(result.slice(result.indexOf(',') + 1))
    }
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.readAsDataURL(blob)
  })
}

export function dataUrlFromBase64(base64: string, mime: string) {
  return `data:${mime || 'application/octet-stream'};base64,${base64}`
}

export function newId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `dev-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
}
