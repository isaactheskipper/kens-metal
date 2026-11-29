import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import {
  ENQUIRY_STATUSES, emptyFilters, type Enquiry, type FollowUp,
} from '../src/dashboard/types.ts'
import {
  calculateKpis, filterEnquiries, followUpState, formatFileSize, isValidStatus,
  paginate, parseLocalDate, quantityFor, safeFilename, safeText, statusTone,
} from '../src/dashboard/utils.ts'
import { nextDevReference as storeReference } from '../src/dashboard/devStore.ts'

const base: Enquiry = {
  id: '1', reference: 'KM-2026-00001', client_request_id: null, status: 'Received',
  project_type: 'cutting', project_label: 'Cutting & profiling', title: 'Plates',
  description: 'Laser cut plates', details: '', customer_name: 'Jane Wanjiku',
  phone: '+254712345678', email: '', company: 'Fabrications Ltd', location: 'Nairobi',
  county: 'Nairobi', town: 'Industrial Area', site_location: '',
  specifications: [], urgent: false, pdf_path: null,
  created_at: '2026-01-10T09:00:00Z', updated_at: '2026-01-10T09:00:00Z',
}

const sample = (overrides: Partial<Enquiry>): Enquiry => ({ ...base, ...overrides })

const followUp = (due_at: string, completed = false): FollowUp => ({
  id: 'f1', enquiry_id: '1', due_at, note: 'Call customer', completed,
  completed_at: null, created_at: '2026-01-01T00:00:00Z',
})

test('all required statuses and tones exist', () => {
  assert.deepEqual([...ENQUIRY_STATUSES], [
    'Received', 'Under Review', 'Quotation in Progress', 'Quotation Sent',
    'Approved', 'In Production', 'Completed', 'Declined',
  ])
  assert.equal(isValidStatus('In Production'), true)
  assert.equal(isValidStatus('Archived'), false)
  assert.equal(statusTone('Quotation Sent'), 'sent')
  assert.equal(statusTone('Unknown'), 'new')
})

test('KPIs and status groups are derived from real records', () => {
  const items = [
    sample({}),
    sample({ reference: 'R2', status: 'Under Review' }),
    sample({ reference: 'R3', status: 'Quotation in Progress' }),
    sample({ reference: 'R4', status: 'In Production' }),
    sample({ reference: 'R5', status: 'Quotation Sent' }),
    sample({ reference: 'R6', status: 'Approved' }),
    sample({ reference: 'R7', status: 'Completed' }),
  ]
  assert.deepEqual(calculateKpis(items), {
    total: 7, new: 1, inProgress: 3, sent: 1, approved: 1, completed: 1,
  })
  assert.deepEqual(
    filterEnquiries(items, { ...emptyFilters, group: 'in-progress' }).map((item) => item.reference),
    ['R2', 'R3', 'R4'],
  )
  assert.equal(filterEnquiries(items, { ...emptyFilters, status: 'Completed' }).length, 1)
})

test('quantity is read from stored specifications only when relevant', () => {
  assert.equal(quantityFor(sample({ specifications: [{ label: 'Quantity', value: '20 pieces' }] })), '20 pieces')
  assert.equal(quantityFor(sample({ specifications: [{ label: 'Sample quantity', value: '3 samples' }] })), '3 samples')
  assert.equal(quantityFor(sample({})), '')
})

test('lifecycle migration maps legacy statuses and records status transitions', () => {
  const sql = readFileSync(
    new URL('../supabase/migrations/0004_enquiry_lifecycle.sql', import.meta.url), 'utf8',
  )
  assert.ok(sql.includes("status = 'Received'"))
  assert.ok(sql.includes("status = 'Quotation Sent'"))
  assert.ok(sql.includes("status = 'Approved'"))
  assert.ok(sql.includes("status = 'Declined'"))
  assert.ok(sql.includes('previous_status text'))
  assert.ok(sql.includes('new_status text'))
  assert.ok(sql.includes('enquiries_status_lifecycle_check'))
  assert.ok(sql.includes('enquiries_normalise_status'))
})

test('search covers reference, customer, phone, company and description', () => {
  const items = [sample({}), sample({ reference: 'KM-2026-00002', customer_name: 'John Smith', phone: '0712345000', company: 'Other Ltd', description: 'Cast brackets', project_label: 'Casting' })]
  const search = (value: string) => filterEnquiries(items, { ...emptyFilters, search: value })
  assert.equal(search('KM-2026-00002').length, 1)
  assert.equal(search('wanjiku').length, 1)
  assert.equal(search('0712345000').length, 1)
  assert.equal(search('fabrications').length, 1)
  assert.equal(search('brackets').length, 1)
  assert.equal(search('nothing').length, 0)
})

test('status, category, date filters and sorting work together', () => {
  const items = [
    sample({}),
    sample({ reference: 'KM-2026-00002', status: 'Approved', project_type: 'casting', project_label: 'Casting', created_at: '2026-02-01T09:00:00Z' }),
    sample({ reference: 'KM-2026-00003', status: 'Received', project_type: 'cutting', created_at: '2025-12-01T09:00:00Z' }),
  ]
  assert.equal(filterEnquiries(items, { ...emptyFilters, status: 'Approved' }).length, 1)
  assert.equal(filterEnquiries(items, { ...emptyFilters, projectType: 'cutting' }).length, 2)
  assert.equal(filterEnquiries(items, { ...emptyFilters, from: '2026-01-01', to: '2026-01-31' }).length, 1)
  assert.deepEqual(filterEnquiries(items, emptyFilters).map((item) => item.reference), [
    'KM-2026-00002', 'KM-2026-00001', 'KM-2026-00003',
  ])
  assert.deepEqual(filterEnquiries(items, { ...emptyFilters, sort: 'oldest' }).map((item) => item.reference), [
    'KM-2026-00003', 'KM-2026-00001', 'KM-2026-00002',
  ])
})

test('pagination clamps the requested page', () => {
  const items = Array.from({ length: 23 }, (_, index) => sample({ reference: `R${index}` }))
  const first = paginate(items, 1, 10)
  assert.equal(first.items.length, 10)
  assert.equal(first.pages, 3)
  assert.equal(paginate(items, 99, 10).page, 3)
  assert.equal(paginate(items, 3, 10).items.length, 3)
})

test('follow-ups classify by local day, not raw timestamps', () => {
  const now = new Date(2026, 0, 15, 9, 0)
  assert.equal(followUpState(followUp('2026-01-14'), now), 'overdue')
  assert.equal(followUpState(followUp('2026-01-15'), now), 'due')
  assert.equal(followUpState(followUp('2026-01-16'), now), 'upcoming')
  assert.equal(followUpState(followUp('2026-01-14', true), now), 'completed')
  assert.equal(parseLocalDate('2026-01-15')?.getDate(), 15)
})

test('public submission uses the security-definer RPC without anonymous RETURNING', () => {
  const api = readFileSync(new URL('../src/dashboard/api.ts', import.meta.url), 'utf8')
  assert.ok(api.includes("client.rpc('submit_enquiry'"))
  assert.ok(!api.includes("attach_enquiry_pdf"))
  assert.ok(!api.includes(".insert(row).select('reference, id')"))
  assert.ok(api.includes('pdf_path: pdfPath'))
  assert.ok(api.includes('files: stagedFiles.map'))
  assert.ok(!api.includes('enquiry_reference_for'))
  assert.ok(api.includes('pdf_size_bytes:'))
  assert.ok(api.indexOf('.upload(') < api.indexOf("client.rpc('submit_enquiry'"))
  const migration = readFileSync(
    new URL('../supabase/migrations/0003_secure_enquiry_submission.sql', import.meta.url),
    'utf8',
  )
  assert.ok(migration.includes('security definer'))
  assert.ok(migration.includes("set search_path = ''"))
  assert.ok(migration.includes('grant execute on function public.submit_enquiry(jsonb) to anon'))
  assert.ok(migration.includes('exception when unique_violation then'))
  assert.ok(migration.includes("coalesce(payload->>'county', '')"))
  assert.ok(migration.includes("drop function if exists public.attach_enquiry_pdf(uuid, text)"))
  assert.ok(!migration.includes('enquiry_reference_for'))
  assert.ok(migration.includes('from storage.objects'))
  assert.ok(migration.includes('10485760'))
  assert.ok(migration.includes("'^incoming/[0-9a-fA-F-]{36}/[A-Za-z0-9._-]{1,120}$'"))
})

test('references use a readable collision-free format from existing values', () => {
  assert.match(storeReference([], new Date('2026-05-01')), /^KM-2026-00001$/)
  assert.match(storeReference([
    sample({ reference: 'KM-2026-00007' }),
    sample({ reference: 'KM-2026-00002' }),
  ], new Date('2026-05-01')), /^KM-2026-00008$/)
})

test('file names and free text are sanitised for storage', () => {
  assert.equal(safeFilename('../../ drawings / final plan.pdf'), '_final_plan.pdf')
  assert.equal(safeText('hello\u0000 world\n'), 'hello world')
  assert.equal(formatFileSize(2048), '2 KB')
})
