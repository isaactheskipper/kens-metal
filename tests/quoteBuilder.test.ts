import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWhatsappMessage,
  buildQuoteWhatsappUrl,
  formatFileSize,
  initialQuoteState,
  sectionRows,
  validateFiles,
  validatePhone,
  validateStep,
  type QuoteState,
} from '../src/utils/quoteBuilder.ts'
import { QUOTE_WHATSAPP, PROJECT_TYPES } from '../src/data/quoteBuilder.ts'
import { generateProjectRequestPdf, pdfFileName } from '../src/utils/projectRequestPdf.ts'

const filled: QuoteState = {
  ...initialQuoteState,
  projectType: 'cutting',
  title: 'Laser cut plates',
  quantity: '20 pieces',
  width: '1200',
  height: '800',
  thickness: '12',
  method: 'Laser CNC',
  material: 'Mild steel',
  finish: 'Painted',
  installation: 'No',
  details: 'Deburr all edges',
  county: 'Nairobi',
  town: 'Industrial Area',
  timeline: 'Within 2 weeks',
  urgent: true,
  name: 'John Smith',
  phone: '+254 751 914171',
  company: 'Example Ltd',
  contactMethod: 'WhatsApp',
  notes: 'Please call before 5pm',
}

test('phone validation accepts Kenyan and international numbers', () => {
  assert.equal(validatePhone('+254 751 914171'), null)
  assert.equal(validatePhone('0751914171'), null)
  assert.equal(validatePhone('+44 7700 900123'), null)
  assert.match(validatePhone('')!, /required/)
  assert.match(validatePhone('abc')!, /valid/)
})

test('required fields are validated per step', () => {
  assert.match(validateStep(0, initialQuoteState).projectType!, /Select/)
  assert.match(validateStep(0, { ...initialQuoteState, projectType: 'other' }).otherType!, /Tell us/)
  assert.match(validateStep(1, initialQuoteState).title!, /description/)
  const errors = validateStep(4, initialQuoteState)
  assert.match(errors.name!, /name/)
  assert.match(errors.phone!, /Phone/)
  assert.deepEqual(validateStep(2, initialQuoteState), {})
})

test('all six project types remain available and document project-specific specs', () => {
  assert.deepEqual(PROJECT_TYPES.map((item) => item.id), [
    'cutting', 'casting', 'forging', 'extrusion', 'metal-analysis', 'other',
  ])
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'cutting')?.specFields.includes('method'))
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'casting')?.specFields.includes('method'))
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'metal-analysis')?.specFields.includes('sampleQuantity'))
})

test('short WhatsApp message points to the prepared PDF and avoids fabricated pricing', () => {
  const message = buildWhatsappMessage(filled, 'KM-PR-TEST', true)
  assert.ok(message.startsWith('Hello Kens Metal Industries'))
  assert.ok(message.includes('Ref: KM-PR-TEST'))
  assert.ok(message.includes('Project: Cutting & profiling'))
  assert.ok(message.includes('Description: Laser cut plates'))
  assert.ok(message.includes('Location: Nairobi, Industrial Area'))
  assert.ok(message.includes('PROJECT QUOTATION REQUEST PDF'))
  assert.ok(message.includes('reference files/photos'))
  assert.ok(!message.toLowerCase().includes('invoice'))
  assert.ok(!message.includes('undefined'))
})

test('WhatsApp destination is the dedicated builder number with an encoded message', () => {
  assert.equal(QUOTE_WHATSAPP, '+254799203089')
  const url = buildQuoteWhatsappUrl(filled, 'KM-PR-TEST', false)
  assert.ok(url.startsWith('https://wa.me/254799203089?text='))
  assert.ok(!url.includes('751914171'))
  const encoded = url.slice(url.indexOf('?text=') + 6)
  assert.ok(!encoded.includes(' '))
  assert.ok(!encoded.includes('\n'))
  assert.equal(decodeURIComponent(encoded), buildWhatsappMessage(filled, 'KM-PR-TEST', false))
  assert.ok(decodeURIComponent(encoded).includes('Ref: KM-PR-TEST'))
})

test('project rows use entered values only and omit empty fields', () => {
  const rows = sectionRows(filled, [])
  assert.ok(rows.some(([label, value]) => label === 'Preferred process' && value === 'Laser CNC'))
  assert.ok(rows.every(([, value]) => value.trim().length > 0))
  const analysis = sectionRows({ ...initialQuoteState, projectType: 'metal-analysis', sampleQuantity: '3 samples' }, [])
  assert.ok(analysis.some(([label, value]) => label === 'Sample quantity' && value === '3 samples'))
  assert.ok(!analysis.some(([label]) => label === 'Preferred process'))
})

test('reference files are listed by name only, not claimed as uploaded', () => {
  const file = new File(['test'], 'plate-drawing.pdf', { type: 'application/pdf' })
  const rows = sectionRows({ ...filled }, [file])
  const referenceRow = rows.find(([label]) => label === 'Reference files')
  assert.equal(referenceRow?.[1], 'plate-drawing.pdf')
  assert.ok(!buildWhatsappMessage(filled, 'KM-PR-TEST', true).includes('uploaded'))
  assert.deepEqual(validateFiles([file], 0).error, null)
})

test('project request PDF is generated as an A4 document from entered data', async () => {
  const reference = 'KM-PR-TEST'
  const doc = await generateProjectRequestPdf({
    state: filled,
    files: [new File(['test'], 'plate-drawing.pdf', { type: 'application/pdf' })],
    reference,
    prepared: new Date('2026-11-29'),
  })
  assert.ok(doc.getNumberOfPages() >= 1)
  assert.ok((doc.output('arraybuffer') as ArrayBuffer).byteLength > 2000)
  assert.equal(pdfFileName(reference), 'KM-PR-TEST-project-quotation-request.pdf')
})

test('empty fields are omitted and Other project type is labelled', () => {
  const minimal = buildWhatsappMessage(
    { ...initialQuoteState, projectType: 'other', otherType: 'Gate repair', name: 'A', phone: '+254751914171' },
    'KM-PR-MIN',
    false,
  )
  assert.ok(minimal.includes('Project: Other — Gate repair'))
  assert.ok(!minimal.includes('Dimensions:'))
  assert.ok(!minimal.includes('Material:'))
  assert.ok(!minimal.includes('reference files/photos'))
  assert.ok(!minimal.includes('null'))
})

test('file sizes are formatted for display', () => {
  assert.equal(formatFileSize(512), '512 B')
  assert.equal(formatFileSize(2048), '2 KB')
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB')
})
