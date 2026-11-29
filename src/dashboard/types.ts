export const ENQUIRY_STATUSES = [
  'New',
  'Under Review',
  'Awaiting Customer',
  'Quotation in Progress',
  'Quotation Sent',
  'Won',
  'Lost',
] as const

export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number]

export const PROJECT_CATEGORIES = [
  'Cutting & profiling',
  'Casting',
  'Forging',
  'Extrusion',
  'Metal analysis',
  'Other / custom project',
] as const

export type SpecRow = { label: string; value: string }

export type Enquiry = {
  id: string
  reference: string
  client_request_id: string | null
  status: EnquiryStatus
  project_type: string
  project_label: string
  title: string
  description: string
  details: string
  customer_name: string
  phone: string
  email: string
  company: string
  location: string
  county: string
  town: string
  site_location: string
  specifications: SpecRow[]
  urgent: boolean
  pdf_path: string | null
  created_at: string
  updated_at: string
}

export type EnquiryFile = {
  id: string
  enquiry_id: string
  file_name: string
  mime_type: string
  size_bytes: number
  storage_path: string
  created_at: string
  data_url?: string
}

export type EnquiryNote = {
  id: string
  enquiry_id: string
  body: string
  author_email: string | null
  created_at: string
}

export type FollowUp = {
  id: string
  enquiry_id: string
  due_at: string
  note: string
  completed: boolean
  completed_at: string | null
  created_at: string
}

export type ActivityItem = {
  id: string
  enquiry_id: string
  action: string
  detail: string
  actor_email: string | null
  created_at: string
}

export type EnquiryFilters = {
  search: string
  status: string
  projectType: string
  from: string
  to: string
  sort: 'newest' | 'oldest'
}

export const emptyFilters: EnquiryFilters = {
  search: '',
  status: '',
  projectType: '',
  from: '',
  to: '',
  sort: 'newest',
}

export type SubmissionFile = {
  name: string
  type: string
  size: number
  base64: string
}

export type EnquirySubmission = {
  clientRequestId: string
  projectType: string
  projectLabel: string
  title: string
  description: string
  specifications: SpecRow[]
  customerName: string
  phone: string
  email: string
  company: string
  location: string
  county: string
  town: string
  siteLocation: string
  urgent: boolean
  files: SubmissionFile[]
  pdf: { filename: string; base64: string } | null
}
