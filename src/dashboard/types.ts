export const ENQUIRY_STATUSES = [
  'Received',
  'Under Review',
  'Quotation in Progress',
  'Quotation Sent',
  'Approved',
  'In Production',
  'Completed',
  'Declined',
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
  previous_status?: string | null
  new_status?: string | null
}

export type EnquiryFilters = {
  search: string
  status: string
  group: string
  projectType: string
  from: string
  to: string
  sort: 'newest' | 'oldest'
}

export const emptyFilters: EnquiryFilters = {
  search: '',
  status: '',
  group: '',
  projectType: '',
  from: '',
  to: '',
  sort: 'newest',
}

export const IN_PROGRESS_STATUSES = ['Under Review', 'Quotation in Progress', 'In Production'] as const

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
