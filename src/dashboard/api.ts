import { STORAGE_BUCKET, backendMode } from './config.ts'
import { getSupabase } from './supabase.ts'
import {
  newId, nextDevReference, readActivity, readEnquiries, readFiles, readFollowUps, readNotes,
  writeActivity, writeEnquiries, writeFiles, writeFollowUps, writeNotes,
} from './devStore.ts'
import { safeFilename, safeText } from './utils.ts'
import type {
  ActivityItem, Enquiry, EnquiryFile, EnquiryNote, EnquiryStatus, EnquirySubmission,
  FollowUp,
} from './types.ts'

export class DashboardError extends Error {}

export type SubmitResult = { reference: string; warnings: string[] }

function supabaseOrThrow() {
  const client = getSupabase()
  if (!client) throw new DashboardError('Supabase is not configured for this deployment.')
  return client
}

function actorEmail() {
  if (backendMode === 'dev') return 'dev@localhost'
  return getSupabase()?.auth.getUser().then(({ data }) => data.user?.email ?? null) ?? Promise.resolve(null)
}

function normalizeEnquiry(row: Record<string, unknown>): Enquiry {
  const specifications = Array.isArray(row.specifications)
    ? (row.specifications as Array<{ label?: unknown; value?: unknown }>)
        .filter((item) => typeof item?.label === 'string' && typeof item?.value === 'string')
        .map((item) => ({ label: String(item.label), value: String(item.value) }))
    : []
  return {
    id: String(row.id ?? ''),
    reference: String(row.reference ?? ''),
    client_request_id: row.client_request_id ? String(row.client_request_id) : null,
    status: (row.status as EnquiryStatus) ?? 'New',
    project_type: String(row.project_type ?? ''),
    project_label: String(row.project_label ?? row.project_type ?? ''),
    title: String(row.title ?? ''),
    description: String(row.description ?? ''),
    details: String(row.details ?? ''),
    customer_name: String(row.customer_name ?? ''),
    phone: String(row.phone ?? ''),
    email: String(row.email ?? ''),
    company: String(row.company ?? ''),
    location: String(row.location ?? ''),
    county: String(row.county ?? ''),
    town: String(row.town ?? ''),
    site_location: String(row.site_location ?? ''),
    specifications,
    urgent: Boolean(row.urgent),
    pdf_path: row.pdf_path ? String(row.pdf_path) : null,
    created_at: String(row.created_at ?? ''),
    updated_at: String(row.updated_at ?? ''),
  }
}

export async function listEnquiries(): Promise<Enquiry[]> {
  if (backendMode === 'dev') return readEnquiries()
  const { data, error } = await supabaseOrThrow()
    .from('enquiries').select('*').order('created_at', { ascending: false }).limit(1000)
  if (error) throw new DashboardError(error.message)
  return (data ?? []).map((row) => normalizeEnquiry(row as Record<string, unknown>))
}

export async function getEnquiry(reference: string): Promise<Enquiry | null> {
  if (backendMode === 'dev') return readEnquiries().find((item) => item.reference === reference) ?? null
  const { data, error } = await supabaseOrThrow().from('enquiries').select('*').eq('reference', reference).maybeSingle()
  if (error) throw new DashboardError(error.message)
  return data ? normalizeEnquiry(data as Record<string, unknown>) : null
}

export async function listFiles(enquiryId: string): Promise<EnquiryFile[]> {
  if (backendMode === 'dev') return readFiles().filter((file) => file.enquiry_id === enquiryId)
  const { data, error } = await supabaseOrThrow()
    .from('enquiry_files').select('*').eq('enquiry_id', enquiryId).order('created_at', { ascending: true })
  if (error) throw new DashboardError(error.message)
  return (data ?? []) as EnquiryFile[]
}

export async function listNotes(enquiryId: string): Promise<EnquiryNote[]> {
  if (backendMode === 'dev') return readNotes().filter((note) => note.enquiry_id === enquiryId)
  const { data, error } = await supabaseOrThrow()
    .from('enquiry_notes').select('*').eq('enquiry_id', enquiryId).order('created_at', { ascending: true })
  if (error) throw new DashboardError(error.message)
  return (data ?? []) as EnquiryNote[]
}

export async function listFollowUps(): Promise<FollowUp[]> {
  if (backendMode === 'dev') return readFollowUps()
  const { data, error } = await supabaseOrThrow()
    .from('enquiry_follow_ups').select('*').order('due_at', { ascending: true }).limit(1000)
  if (error) throw new DashboardError(error.message)
  return (data ?? []) as FollowUp[]
}

export async function listActivity(enquiryId?: string): Promise<ActivityItem[]> {
  if (backendMode === 'dev') {
    const items = readActivity()
    return enquiryId ? items.filter((item) => item.enquiry_id === enquiryId) : items
  }
  let query = supabaseOrThrow().from('enquiry_activity').select('*').order('created_at', { ascending: false }).limit(200)
  if (enquiryId) query = query.eq('enquiry_id', enquiryId)
  const { data, error } = await query
  if (error) throw new DashboardError(error.message)
  return (data ?? []) as ActivityItem[]
}

async function logActivity(client: NonNullable<ReturnType<typeof getSupabase>>, enquiryId: string, action: string, detail: string) {
  const email = await actorEmail()
  await client.from('enquiry_activity').insert({
    enquiry_id: enquiryId, action, detail, actor_email: email,
  })
}

export async function updateStatus(reference: string, status: EnquiryStatus) {
  if (!['New', 'Under Review', 'Awaiting Customer', 'Quotation in Progress', 'Quotation Sent', 'Won', 'Lost'].includes(status)) {
    throw new DashboardError('Unknown enquiry status.')
  }
  if (backendMode === 'dev') {
    const items = readEnquiries().map((item) => item.reference === reference
      ? { ...item, status, updated_at: new Date().toISOString() }
      : item)
    writeEnquiries(items)
    const enquiry = items.find((item) => item.reference === reference)
    if (enquiry) {
      writeActivity([...readActivity(), {
        id: newId(), enquiry_id: enquiry.id, action: 'Status changed', detail: status,
        actor_email: 'dev@localhost', created_at: new Date().toISOString(),
      }])
    }
    return
  }
  const client = supabaseOrThrow()
  const { data: enquiry, error: findError } = await client.from('enquiries').select('id').eq('reference', reference).maybeSingle()
  if (findError) throw new DashboardError(findError.message)
  if (!enquiry) throw new DashboardError('Enquiry not found.')
  const { error } = await client.from('enquiries').update({ status, updated_at: new Date().toISOString() }).eq('reference', reference)
  if (error) throw new DashboardError(error.message)
  await logActivity(client, String(enquiry.id), 'Status changed', status)
}

export async function addNote(reference: string, body: string) {
  const text = safeText(body)
  if (!text) throw new DashboardError('Write a note before saving.')
  const now = new Date().toISOString()
  if (backendMode === 'dev') {
    const enquiry = readEnquiries().find((item) => item.reference === reference)
    if (!enquiry) throw new DashboardError('Enquiry not found.')
    writeNotes([...readNotes(), {
      id: newId(), enquiry_id: enquiry.id, body: text, author_email: 'dev@localhost', created_at: now,
    }])
    writeActivity([...readActivity(), {
      id: newId(), enquiry_id: enquiry.id, action: 'Internal note added', detail: text.slice(0, 120),
      actor_email: 'dev@localhost', created_at: now,
    }])
    return
  }
  const client = supabaseOrThrow()
  const { data: enquiry, error: findError } = await client.from('enquiries').select('id').eq('reference', reference).maybeSingle()
  if (findError) throw new DashboardError(findError.message)
  if (!enquiry) throw new DashboardError('Enquiry not found.')
  const email = await actorEmail()
  const { error } = await client.from('enquiry_notes').insert({
    enquiry_id: enquiry.id, body: text, author_email: email,
  })
  if (error) throw new DashboardError(error.message)
  await logActivity(client, String(enquiry.id), 'Internal note added', text.slice(0, 120))
}

export async function saveFollowUp(reference: string, dueAt: string, note: string, id?: string) {
  if (!dueAt) throw new DashboardError('Choose a follow-up date.')
  const text = safeText(note, 1000)
  if (backendMode === 'dev') {
    const enquiry = readEnquiries().find((item) => item.reference === reference)
    if (!enquiry) throw new DashboardError('Enquiry not found.')
    const items = readFollowUps()
    if (id) {
      writeFollowUps(items.map((item) => item.id === id ? { ...item, due_at: dueAt, note: text, completed: false } : item))
    } else {
      writeFollowUps([...items, {
        id: newId(), enquiry_id: enquiry.id, due_at: dueAt, note: text,
        completed: false, completed_at: null, created_at: new Date().toISOString(),
      }])
    }
    writeActivity([...readActivity(), {
      id: newId(), enquiry_id: enquiry.id, action: id ? 'Follow-up rescheduled' : 'Follow-up added',
      detail: dueAt, actor_email: 'dev@localhost', created_at: new Date().toISOString(),
    }])
    return
  }
  const client = supabaseOrThrow()
  const { data: enquiry, error: findError } = await client.from('enquiries').select('id').eq('reference', reference).maybeSingle()
  if (findError) throw new DashboardError(findError.message)
  if (!enquiry) throw new DashboardError('Enquiry not found.')
  const payload = { enquiry_id: enquiry.id, due_at: dueAt, note: text, completed: false, completed_at: null }
  const { error } = id
    ? await client.from('enquiry_follow_ups').update(payload).eq('id', id)
    : await client.from('enquiry_follow_ups').insert(payload)
  if (error) throw new DashboardError(error.message)
  await logActivity(client, String(enquiry.id), id ? 'Follow-up rescheduled' : 'Follow-up added', dueAt)
}

export async function completeFollowUp(id: string) {
  const now = new Date().toISOString()
  if (backendMode === 'dev') {
    const items = readFollowUps().map((item) => item.id === id ? { ...item, completed: true, completed_at: now } : item)
    writeFollowUps(items)
    const target = items.find((item) => item.id === id)
    if (target) {
      writeActivity([...readActivity(), {
        id: newId(), enquiry_id: target.enquiry_id, action: 'Follow-up completed',
        detail: target.note || target.due_at, actor_email: 'dev@localhost', created_at: now,
      }])
    }
    return
  }
  const client = supabaseOrThrow()
  const { data: target, error: findError } = await client.from('enquiry_follow_ups').select('enquiry_id').eq('id', id).maybeSingle()
  if (findError) throw new DashboardError(findError.message)
  const { error } = await client.from('enquiry_follow_ups').update({ completed: true, completed_at: now }).eq('id', id)
  if (error) throw new DashboardError(error.message)
  if (target) await logActivity(client, String(target.enquiry_id), 'Follow-up completed', '')
}

export async function getFileUrl(file: EnquiryFile) {
  if (backendMode === 'dev') return file.data_url ?? null
  const { data, error } = await supabaseOrThrow()
    .storage.from(STORAGE_BUCKET).createSignedUrl(file.storage_path, 60)
  if (error) throw new DashboardError(error.message)
  return data.signedUrl
}

function bytesFromBase64(base64: string) {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i)
  return bytes
}

export async function submitEnquiry(payload: EnquirySubmission): Promise<SubmitResult> {
  const warnings: string[] = []

  if (backendMode === 'dev') {
    const locationRows = [
      payload.county ? { label: 'County', value: payload.county } : null,
      payload.town ? { label: 'Town / city', value: payload.town } : null,
      payload.siteLocation ? { label: 'Installation location', value: payload.siteLocation } : null,
    ].filter((row): row is { label: string; value: string } => row !== null)
    const existing = readEnquiries().find((item) => item.client_request_id === payload.clientRequestId)
    if (existing) return { reference: existing.reference, warnings: ['This request was already submitted on this device.'] }
    const reference = nextDevReference(readEnquiries())
    const now = new Date().toISOString()
    const enquiry: Enquiry = {
      id: newId(), reference, client_request_id: payload.clientRequestId, status: 'New',
      project_type: payload.projectType, project_label: payload.projectLabel,
      title: safeText(payload.title, 300), description: safeText(payload.description, 2000), details: '',
      customer_name: safeText(payload.customerName, 200), phone: safeText(payload.phone, 60),
      email: safeText(payload.email, 200), company: safeText(payload.company, 200),
      location: safeText(payload.location, 300),
      county: safeText(payload.county, 100), town: safeText(payload.town, 120),
      site_location: safeText(payload.siteLocation, 300),
      specifications: [...payload.specifications, ...locationRows],
      urgent: payload.urgent, pdf_path: payload.pdf ? `dev/${reference}/${payload.pdf.filename}` : null,
      created_at: now, updated_at: now,
    }
    writeEnquiries([...readEnquiries(), enquiry])
    const files: EnquiryFile[] = payload.files.map((file) => ({
      id: newId(), enquiry_id: enquiry.id, file_name: safeFilename(file.name), mime_type: file.type,
      size_bytes: file.size, storage_path: `dev/${reference}/${safeFilename(file.name)}`,
      created_at: now, data_url: `data:${file.type};base64,${file.base64}`,
    }))
    if (payload.pdf) {
      files.push({
        id: newId(), enquiry_id: enquiry.id, file_name: payload.pdf.filename, mime_type: 'application/pdf',
        size_bytes: bytesFromBase64(payload.pdf.base64).length, storage_path: `dev/${reference}/${payload.pdf.filename}`,
        created_at: now, data_url: `data:application/pdf;base64,${payload.pdf.base64}`,
      })
    }
    writeFiles([...readFiles(), ...files])
    writeActivity([...readActivity(), {
      id: newId(), enquiry_id: enquiry.id, action: 'Enquiry created', detail: reference,
      actor_email: null, created_at: now,
    }])
    return { reference, warnings: ['Development mode: this enquiry is stored only in this browser and is not visible to staff.'] }
  }

  const client = supabaseOrThrow()
  const locationSpecs = [
    payload.county ? { label: 'County', value: payload.county } : null,
    payload.town ? { label: 'Town / city', value: payload.town } : null,
    payload.siteLocation ? { label: 'Installation location', value: payload.siteLocation } : null,
  ].filter((row): row is { label: string; value: string } => row !== null)
  const specifications = [...payload.specifications, ...locationSpecs]
  const row = {
    client_request_id: payload.clientRequestId,
    status: 'New',
    project_type: payload.projectType,
    project_label: payload.projectLabel,
    title: safeText(payload.title, 300),
    description: safeText(payload.description, 2000),
    customer_name: safeText(payload.customerName, 200),
    phone: safeText(payload.phone, 60),
    email: safeText(payload.email, 200),
    company: safeText(payload.company, 200),
    location: safeText(payload.location, 300),
    county: safeText(payload.county, 100),
    town: safeText(payload.town, 120),
    site_location: safeText(payload.siteLocation, 300),
    specifications,
    urgent: payload.urgent,
  }
  let { data: inserted, error: insertError } = await client
    .from('enquiries').insert(row).select('reference, id').maybeSingle()

  // Older databases can lack the structured location columns (migration 0002).
  // The values are still stored in `specifications` and the combined `location` field.
  if (insertError && /county|town|site_location/.test(insertError.message)) {
    const legacyRow = Object.fromEntries(
      Object.entries(row).filter(([key]) => !['county', 'town', 'site_location'].includes(key)),
    )
    const retry = await client.from('enquiries').insert(legacyRow).select('reference, id').maybeSingle()
    inserted = retry.data
    insertError = retry.error
  }

  let reference: string
  if (insertError) {
    if (insertError.code === '23505') {
      const { data: existing, error: existingError } = await client
        .from('enquiries').select('reference, id').eq('client_request_id', payload.clientRequestId).maybeSingle()
      if (existingError) throw new DashboardError(existingError.message)
      if (!existing) throw new DashboardError('Could not confirm your earlier submission.')
      reference = String(existing.reference)
      return { reference, warnings: ['This request was already submitted.'] }
    }
    throw new DashboardError(insertError.message)
  }
  if (!inserted) throw new DashboardError('The enquiry could not be created.')
  const enquiryId = String(inserted.id)
  reference = String(inserted.reference)

  for (const file of payload.files) {
    const path = `${reference}/${newId()}-${safeFilename(file.name)}`
    const { error } = await client.storage.from(STORAGE_BUCKET).upload(path, bytesFromBase64(file.base64), {
      contentType: file.type, upsert: false,
    })
    if (error) {
      warnings.push(`The reference file "${safeFilename(file.name)}" could not be uploaded.`)
      continue
    }
    const { error: metaError } = await client.from('enquiry_files').insert({
      enquiry_id: enquiryId, storage_path: path, file_name: safeFilename(file.name),
      mime_type: file.type, size_bytes: file.size,
    })
    if (metaError) warnings.push(`Could not record "${safeFilename(file.name)}".`)
  }

  if (payload.pdf) {
    const path = `${reference}/${safeFilename(payload.pdf.filename)}`
    const { error } = await client.storage.from(STORAGE_BUCKET).upload(path, bytesFromBase64(payload.pdf.base64), {
      contentType: 'application/pdf', upsert: false,
    })
    if (error) warnings.push('The project request PDF could not be uploaded.')
    else {
      const { error: updateError } = await client.from('enquiries').update({ pdf_path: path }).eq('id', enquiryId)
      if (updateError) warnings.push('Could not attach the project request PDF to the enquiry.')
      const { error: metaError } = await client.from('enquiry_files').insert({
        enquiry_id: enquiryId, storage_path: path, file_name: safeFilename(payload.pdf.filename),
        mime_type: 'application/pdf', size_bytes: bytesFromBase64(payload.pdf.base64).length,
      })
      if (metaError) warnings.push('Could not record the project request PDF.')
    }
  }

  return { reference, warnings }
}
