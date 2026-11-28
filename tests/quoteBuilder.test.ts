import test from 'node:test'
import assert from 'node:assert/strict'
import {
  buildWhatsappMessage,
  formatFileSize,
  initialQuoteState,
  validatePhone,
  validateStep,
  type QuoteState,
} from '../src/utils/quoteBuilder.ts'

const filled: QuoteState = {
  ...initialQuoteState,
  projectType: 'cutting',
  title: 'Laser cut plates',
  quantity: '20 pieces',
  width: '1200',
  height: '800',
  thickness: '12',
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

test('WhatsApp message includes filled fields in a structured format', () => {
  const message = buildWhatsappMessage(filled, true)
  assert.ok(message.startsWith('Hello Kens Metal Industries'))
  assert.ok(message.includes('PROJECT INFORMATION'))
  assert.ok(message.includes('Project type: Cutting & profiling'))
  assert.ok(message.includes('Dimensions: 1200 × 800 × 12 mm'))
  assert.ok(message.includes('Location: Nairobi, Industrial Area'))
  assert.ok(message.includes('Urgent: Yes'))
  assert.ok(message.includes('CUSTOMER INFORMATION'))
  assert.ok(message.includes('Company: Example Ltd'))
  assert.ok(message.includes('Reference files/photos to attach in WhatsApp: Yes'))
  assert.ok(message.includes('attach the reference files manually'))
  assert.ok(!message.includes('undefined'))
})

test('empty fields are omitted and Other project type is labelled', () => {
  const minimal = buildWhatsappMessage({ ...initialQuoteState, projectType: 'other', otherType: 'Gate repair', name: 'A', phone: '+254751914171' }, false)
  assert.ok(minimal.includes('Project type: Other — Gate repair'))
  assert.ok(!minimal.includes('Dimensions:'))
  assert.ok(!minimal.includes('Material:'))
  assert.ok(!minimal.includes('Reference files/photos to attach in WhatsApp: Yes'))
  assert.ok(!minimal.includes('null'))
})

test('file sizes are formatted for display', () => {
  assert.equal(formatFileSize(512), '512 B')
  assert.equal(formatFileSize(2048), '2 KB')
  assert.equal(formatFileSize(2 * 1024 * 1024), '2.0 MB')
})
