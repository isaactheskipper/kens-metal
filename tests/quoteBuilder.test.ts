import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildShareText,
  buildWhatsappMessage,
  buildQuoteWhatsappUrl,
  formatFileSize,
  initialQuoteState,
  sectionRows,
  validateAll,
  validateFiles,
  validatePhone,
  validateStep,
  type QuoteState,
} from '../src/utils/quoteBuilder.ts'
import { QUOTE_WHATSAPP, PROJECT_TYPES } from '../src/data/quoteBuilder.ts'
import { KENYA_COUNTIES, COUNTY_TOWNS, townsForCounty, areasForLocation } from '../src/data/locations.ts'
import { generateProjectRequestPdf, pdfFileName } from '../src/utils/projectRequestPdf.ts'

const filled: QuoteState = {
  ...initialQuoteState,
  projectType: 'cutting',
  title: 'Laser cut 12 mm mild steel plates',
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

test('all 47 counties and their filtered towns are available locally', () => {
  assert.equal(KENYA_COUNTIES.length, 47)
  assert.ok(KENYA_COUNTIES.every((county) => (COUNTY_TOWNS[county] ?? []).length > 0))
  assert.ok(townsForCounty('Nairobi').includes('Industrial Area'))
  assert.ok(!townsForCounty('Kisumu').includes('Industrial Area'))
  assert.ok(areasForLocation('Nairobi', 'Nairobi').includes('Industrial Area'))
})

test('final validation checks every step including structured location', () => {
  assert.deepEqual(validateAll(filled), {})
  const errors = validateAll({ ...initialQuoteState })
  assert.match(errors.projectType!, /Select/)
  assert.match(errors.title!, /description/)
  assert.match(errors.county!, /county/)
  assert.match(errors.town!, /town/)
  assert.match(errors.name!, /name/)
  assert.match(errors.phone!, /Phone/)
  const wrongTown = validateAll({ ...filled, town: 'Kisumu' })
  assert.match(wrongTown.town!, /selected county/)
})

test('WhatsApp message carries saved reference and installation location', () => {
  const message = buildWhatsappMessage({ ...filled, siteLocation: 'Plot 12, Stage 42' }, 'KM-2026-00001', false)
  assert.ok(message.includes('Enquiry reference: KM-2026-00001'))
  assert.ok(message.includes('Location: Kenya, Nairobi, Industrial Area — Plot 12, Stage 42'))
})

test('all six project types remain available and document project-specific specs', () => {
  assert.deepEqual(PROJECT_TYPES.map((item) => item.id), [
    'cutting', 'casting', 'forging', 'extrusion', 'metal-analysis', 'other',
  ])
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'cutting')?.specFields.includes('method'))
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'casting')?.specFields.includes('method'))
  assert.ok(PROJECT_TYPES.find((item) => item.id === 'metal-analysis')?.specFields.includes('sampleQuantity'))
})

test('WhatsApp message is professional, relevant and omits empty fields', () => {
  const message = buildWhatsappMessage(filled, 'KM-PR-TEST', true)
  assert.ok(message.startsWith('Hello Kens Metal Team,\n'))
  assert.ok(message.includes('I would like to request a quotation for my project.'))
  assert.ok(message.includes('Project type: Cutting & profiling'))
  assert.ok(message.includes('Project description: Laser cut 12 mm mild steel plates'))
  assert.ok(message.includes('Specifications: Preferred process: Laser CNC; Dimensions: 1200 × 800 × 12 mm; Material: Mild steel; Finish: Painted; Installation: No; Timeline: Within 2 weeks; Urgent'))
  assert.ok(message.includes('Quantity: 20 pieces'))
  assert.ok(message.includes('Location: Kenya, Nairobi, Industrial Area'))
  assert.ok(message.includes('Customer name: John Smith'))
  assert.ok(message.includes('Contact number: +254 751 914171'))
  assert.ok(message.includes('I have prepared a project request document (Ref: KM-PR-TEST) with additional information.'))
  assert.ok(message.includes('Kindly review my request and advise me on the next steps.'))
  assert.ok(!message.includes('including any additional information required'))
  assert.ok(message.endsWith('Thank you.'))
  assert.ok(!message.includes('invoice'))
  assert.ok(!message.includes('undefined'))
})

test('native share text states that the PDF is attached and uses the same project data', () => {
  const wa = buildWhatsappMessage(filled, 'KM-PR-TEST', true)
  const share = buildShareText(filled, 'KM-PR-TEST', true)
  assert.ok(share.includes('I have attached the project request document'))
  assert.ok(share.includes('Project type: Cutting & profiling'))
  assert.ok(share.includes('Quantity: 20 pieces'))
  assert.ok(!share.includes('will attach it together'))
  assert.notEqual(share, wa)
})

test('WhatsApp destination is 254799203089 with a properly encoded message', () => {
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

test('reference files are listed by name only and are never claimed as uploaded', () => {
  const file = new File(['test'], 'plate-drawing.pdf', { type: 'application/pdf' })
  const rows = sectionRows({ ...filled }, [file])
  assert.equal(rows.find(([label]) => label === 'Reference files')?.[1], 'plate-drawing.pdf')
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
  assert.equal(pdfFileName(reference), 'KensMetal_ProjectRequest_KM-PR-TEST.pdf')
})

test('empty fields are omitted and Other project type is labelled', () => {
  const minimal = buildWhatsappMessage(
    { ...initialQuoteState, projectType: 'other', otherType: 'Gate repair', name: 'A', phone: '+254751914171' },
    'KM-PR-MIN',
    false,
  )
  assert.ok(minimal.includes('Project type: Other — Gate repair'))
  assert.ok(!minimal.includes('Dimensions:'))
  assert.ok(!minimal.includes('Material:'))
  assert.ok(!minimal.includes('Specifications:'))
  assert.ok(!minimal.includes('Location:'))
  assert.ok(!minimal.includes('null'))
})

test('file sizes are formatted for display', () => {
  assert.equal(formatFileSize(512), '512 B')
  assert.equal(formatFileSize(2048), '2 KB')
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB')
})
