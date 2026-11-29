import { sectionRows, type QuoteState } from './quoteBuilder.ts'

const INK = [14, 16, 15] as const
const SIGNAL = [200, 64, 30] as const
const MUTED = [90, 93, 83] as const
const LINE = [214, 211, 203] as const

const PAGE_W = 210
const PAGE_H = 297
const MARGIN = 18
const CONTENT_W = PAGE_W - MARGIN * 2

type PdfInput = {
  state: QuoteState
  files: File[]
  reference: string
  prepared: Date
}

function groupFor(label: string) {
  if (['Name', 'Phone', 'Email', 'Company', 'Preferred contact'].includes(label)) return 'CUSTOMER INFORMATION'
  if (['Location', 'Timeline', 'Urgent', 'Site visit preferred'].includes(label)) return 'LOCATION & REQUIREMENTS'
  if (label === 'Reference files') return 'REFERENCE FILES'
  return 'PROJECT SPECIFICATION'
}

async function loadLogo() {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}images/logo-light.png`)
    if (!response.ok) return null
    const buffer = await response.arrayBuffer()
    let binary = ''
    new Uint8Array(buffer).forEach((byte) => { binary += String.fromCharCode(byte) })
    return `data:image/png;base64,${btoa(binary)}`
  } catch {
    return null
  }
}

export function pdfFileName(reference: string) {
  const safeReference = reference.replace(/[^A-Za-z0-9_-]/g, '-')
  return `KensMetal_ProjectRequest_${safeReference}.pdf`
}

export async function generateProjectRequestPdf({ state, files, reference, prepared }: PdfInput) {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'mm', format: 'a4' })
  const logo = await loadLogo()
  const date = prepared.toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })

  const drawHeader = () => {
    doc.setTextColor(...INK)
    if (logo) doc.addImage(logo, 'PNG', MARGIN, 14, 44, 22)
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(17)
    doc.text('PROJECT QUOTATION REQUEST', MARGIN, 52)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(...MUTED)
    doc.text(`Reference: ${reference}`, MARGIN, 59)
    doc.text(`Prepared: ${date}`, MARGIN, 64)
    doc.setDrawColor(...SIGNAL)
    doc.setLineWidth(0.8)
    doc.line(MARGIN, 69, PAGE_W - MARGIN, 69)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8)
    doc.text('Customer-generated project specification for assessment. Not an official quotation or invoice.', MARGIN, 75)
    return 84
  }

  let y = drawHeader()
  const ensureSpace = (needed: number) => {
    if (y + needed > PAGE_H - 34) {
      doc.addPage()
      y = drawHeader()
    }
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(...SIGNAL)
  doc.text('KENS METAL INDUSTRIES — PROJECT REQUEST', MARGIN, y)
  y += 9

  let currentGroup = ''
  const rows = sectionRows(state, files)
  for (const [label, value] of rows) {
    const group = groupFor(label)
    if (group !== currentGroup) {
      currentGroup = group
      ensureSpace(14)
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(9.5)
      doc.setTextColor(...INK)
      doc.text(group, MARGIN, y)
      doc.setDrawColor(...LINE)
      doc.setLineWidth(0.2)
      doc.line(MARGIN, y + 2.5, PAGE_W - MARGIN, y + 2.5)
      y += 9
    }

    // Draw line by line so a single long answer can continue onto new pages
    // instead of running into the footer/disclaimer area.
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    const lines = doc.splitTextToSize(value, CONTENT_W - 52) as string[]
    const lineHeight = 4.8
    lines.forEach((line, index) => {
      if (y + 7 > PAGE_H - 34) {
        doc.addPage()
        y = drawHeader()
      }
      if (index === 0) {
        doc.setFont('helvetica', 'bold')
        doc.setTextColor(...MUTED)
        doc.text(label, MARGIN, y + 4)
      }
      doc.setFont('helvetica', 'normal')
      doc.setFontSize(9)
      doc.setTextColor(...INK)
      doc.text(line, MARGIN + 52, y + 4)
      y += lineHeight
    })
    y += 1.2
    if (y + 3 > PAGE_H - 34) {
      doc.addPage()
      y = drawHeader()
    }
    doc.setDrawColor(...LINE)
    doc.setLineWidth(0.2)
    doc.line(MARGIN, y, PAGE_W - MARGIN, y)
    y += 3
  }

  if (files.length) {
    const note = 'File names only. Original files are not embedded in or uploaded by this website; attach them manually in WhatsApp.'
    ensureSpace(16)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(8)
    doc.setTextColor(...MUTED)
    const noteLines = doc.splitTextToSize(note, CONTENT_W) as string[]
    doc.text(noteLines, MARGIN, y + 2)
    y += noteLines.length * 4 + 6
  }

  const disclaimer =
    'This document is a customer-generated project quotation request provided for assessment by Kens Metal. ' +
    'It does not constitute an official quotation, confirmed price, invoice, or acceptance of the project.'
  for (let page = 1; page <= doc.getNumberOfPages(); page += 1) {
    doc.setPage(page)
    doc.setDrawColor(...LINE)
    doc.line(MARGIN, PAGE_H - 30, PAGE_W - MARGIN, PAGE_H - 30)
    doc.setFont('helvetica', 'italic')
    doc.setFontSize(7.5)
    doc.setTextColor(...MUTED)
    const lines = doc.splitTextToSize(disclaimer, CONTENT_W - 18) as string[]
    doc.text(lines, MARGIN, PAGE_H - 25)
    doc.setFont('helvetica', 'normal')
    doc.text(`Page ${page} of ${doc.getNumberOfPages()}`, PAGE_W - MARGIN - 18, PAGE_H - 9)
  }

  return doc
}

/** Explicit Blob download via a temporary anchor; preview stays a separate link. */
export function downloadProjectRequest(blob: Blob, reference: string) {
  if (typeof document === 'undefined' || typeof URL.createObjectURL !== 'function') {
    throw new Error('Downloads are not available in this environment.')
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = pdfFileName(reference)
  link.rel = 'noopener'
  link.style.display = 'none'
  document.body.appendChild(link)
  try {
    link.click()
  } finally {
    link.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
}
