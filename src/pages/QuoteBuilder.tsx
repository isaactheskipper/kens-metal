import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Upload, X } from 'lucide-react'
import { SEO } from '../components/SEO.tsx'
import { PageHero } from '../components/PageHero.tsx'
import { Picture } from '../components/Picture.tsx'
import { QuoteSummary } from '../components/QuoteSummary.tsx'
import {
  PROJECT_TYPES,
  STEPS,
  CONTACT_METHODS,
  FINISH_OPTIONS,
  INSTALLATION_OPTIONS,
  MATERIAL_OPTIONS,
  TIMELINE_OPTIONS,
  METHOD_LABELS,
  QUOTE_WHATSAPP,
} from '../data/quoteBuilder.ts'
import { createRequestReference, buildQuoteWhatsappUrl, buildShareText, sectionRows, projectLabel } from '../utils/quoteBuilder.ts'
import { submitEnquiry } from '../dashboard/api.ts'
import { backendMode } from '../dashboard/config.ts'
import { blobToBase64 } from '../dashboard/devStore.ts'
import { downloadProjectRequest, generateProjectRequestPdf, pdfFileName } from '../utils/projectRequestPdf.ts'
import {
  formatFileSize,
  initialQuoteState,
  validateFiles,
  validateStep,
  type QuoteState,
} from '../utils/quoteBuilder.ts'

type FieldProps = {
  id: string
  label: string
  value: string
  onChange: (value: string) => void
  error?: string
  placeholder?: string
  type?: string
  optional?: boolean
}

function TextField({ id, label, value, onChange, error, placeholder, type = 'text', optional }: FieldProps) {
  return (
    <div className="field qb-field">
      <label className="field-label" htmlFor={id}>
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <span className="qb-error" id={`${id}-error`}>{error}</span>}
    </div>
  )
}

function SelectField({
  id,
  label,
  value,
  onChange,
  options,
  optional,
  placeholder,
}: Omit<FieldProps, 'placeholder'> & { options: string[]; placeholder?: string }) {
  return (
    <div className="field qb-field">
      <label className="field-label" htmlFor={id}>
        {label} {optional && <span className="optional">(optional)</span>}
      </label>
      <select id={id} value={value} onChange={(event) => onChange(event.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option} value={option}>{option}</option>
        ))}
      </select>
    </div>
  )
}

/** Soft hyphens let narrow step cards break long single words at sensible points. */
const STEP_LABELS: Record<string, string> = {
  Specifications: 'Speci\u00ADfica\u00ADtions',
  Location: 'Loca\u00ADtion',
  References: 'Refe\u00ADrences',
}

function isIosDevice() {
  if (typeof navigator === 'undefined') return false
  return /iPad|iPhone|iPod/.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
}

function canShareFile(file: File) {
  if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
    return false
  }
  try {
    return navigator.canShare({ files: [file] }) === true
  } catch {
    return false
  }
}

export default function QuoteBuilder() {
  const [params] = useSearchParams()
  const preselected = params.get('type')
  const [step, setStep] = useState(0)
  const [state, setState] = useState<QuoteState>(() => ({
    ...initialQuoteState,
    projectType: PROJECT_TYPES.some((item) => item.id === preselected) ? preselected! : '',
  }))
  const [files, setFiles] = useState<File[]>([])
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [fileError, setFileError] = useState<string | null>(null)
  const [reference] = useState(() => createRequestReference())
  const [clientRequestId] = useState(() => {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
    return `qb-${Date.now()}-${Math.random().toString(36).slice(2)}`
  })
  const [submitting, setSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<{ reference: string; warnings: string[] } | null>(null)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [pdfKey, setPdfKey] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [shareSupported] = useState(() => {
    if (typeof File === 'undefined') return false
    return canShareFile(new File([new Uint8Array([37, 80, 68, 70])], 'probe.pdf', { type: 'application/pdf' }))
  })
  const [flowStatus, setFlowStatus] = useState<{
    text: string
    tone: 'info' | 'error'
    showWaLink?: boolean
  } | null>(null)

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl) }, [pdfUrl])

  const currentType = PROJECT_TYPES.find((item) => item.id === state.projectType)
  const hasField = (field: string) => currentType?.specFields.includes(field) ?? false
  const whatsappUrl = buildQuoteWhatsappUrl(state, reference, files.length > 0)
  const requestKey = () => JSON.stringify({ state, fileNames: files.map((file) => file.name) })

  const update = (key: keyof QuoteState, value: string | boolean) => {
    setState((previous) => ({ ...previous, [key]: value }))
    setErrors((previous) => {
      if (!previous[key as string]) return previous
      const next = { ...previous }
      delete next[key as string]
      return next
    })
  }

  const next = () => {
    const found = validateStep(step, state)
    if (Object.keys(found).length) {
      setErrors(found)
      return
    }
    setErrors({})
    setStep((value) => Math.min(value + 1, STEPS.length - 1))
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const back = () => {
    setErrors({})
    setStep((value) => Math.max(value - 1, 0))
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const goTo = (target: number) => {
    if (target > step) return
    setErrors({})
    setStep(target)
    window.scrollTo({ top: 0, behavior: 'auto' })
  }

  const addFiles = (incoming: File[]) => {
    if (!incoming.length) return
    const result = validateFiles(incoming, files.length)
    if (result.error) {
      setFileError(result.error)
      return
    }
    setFileError(null)
    setFiles((previous) => [...previous, ...result.valid])
  }

  const onInputFiles = (event: ChangeEvent<HTMLInputElement>) => {
    addFiles(Array.from(event.target.files ?? []))
    event.target.value = ''
  }

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    addFiles(Array.from(event.dataTransfer.files ?? []))
  }

  const applyPdf = (doc: Awaited<ReturnType<typeof generateProjectRequestPdf>>) => {
    const blob = doc.output('blob')
    setPdfBlob(blob)
    setPdfUrl(URL.createObjectURL(blob))
    setPdfKey(requestKey())
  }

  const generatePdf = async () => {
    setPdfError(null)
    setFlowStatus(null)
    try {
      applyPdf(await generateProjectRequestPdf({ state, files, reference, prepared: new Date() }))
      setFlowStatus({ text: 'PDF generated. Preview, download or share it, then send your request.', tone: 'info' })
    } catch {
      setPdfError('The project request could not be generated. Please try again.')
    }
  }

  const openWhatsapp = () => {
    const link = document.createElement('a')
    link.href = whatsappUrl
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  /** iOS Safari often previews blob downloads; its share sheet is the reliable save path. */
  const downloadPdf = async () => {
    if (!pdfBlob || busy) return
    setFlowStatus(null)
    const file = new File([pdfBlob], pdfFileName(reference), { type: 'application/pdf' })
    if (isIosDevice() && canShareFile(file)) {
      setBusy(true)
      try {
        await navigator.share({ files: [file], title: 'Project request — Kens Metal Industries' })
        setFlowStatus({ text: 'Use the share menu to save the PDF to Files, or choose an app. Nothing has been sent.', tone: 'info' })
        return
      } catch (error) {
        if ((error as Error).name === 'AbortError') {
          setFlowStatus({ text: 'Sharing was cancelled. Nothing was saved or sent.', tone: 'info' })
          return
        }
      } finally {
        setBusy(false)
      }
    }
    try {
      downloadProjectRequest(pdfBlob, reference)
      setFlowStatus(isIosDevice()
        ? { text: 'If Safari opened a preview, tap Share then Save to Files to keep the PDF. Nothing has been sent.', tone: 'info' }
        : { text: `Download started: ${pdfFileName(reference)}. Check your downloads. Nothing has been sent.`, tone: 'info' })
    } catch {
      setFlowStatus({ text: 'The download could not start. Please try Download PDF again.', tone: 'error' })
    }
  }

  /** Optional convenience: share PDF + message together where the device supports it. */
  const shareProjectRequest = async () => {
    if (!pdfBlob || busy) return
    const file = new File([pdfBlob], pdfFileName(reference), { type: 'application/pdf' })
    if (!canShareFile(file)) {
      setFlowStatus({ text: 'File sharing is not available here. Use Send Request to Kens Metal instead.', tone: 'error', showWaLink: true })
      return
    }
    setFlowStatus(null)
    setBusy(true)
    try {
      await navigator.share({
        files: [file],
        title: 'Project request — Kens Metal Industries',
        text: buildShareText(state, reference, files.length > 0),
      })
      setFlowStatus({ text: 'Your PDF and message were handed to the share sheet. If WhatsApp was chosen, review the draft there and press Send. Nothing has been sent.', tone: 'info' })
    } catch (error) {
      setFlowStatus((error as Error).name === 'AbortError'
        ? { text: 'Sharing was cancelled. Nothing was sent. You can still send your request on WhatsApp.', tone: 'info', showWaLink: true }
        : { text: 'Sharing was not completed. Use Send Request to Kens Metal instead.', tone: 'error', showWaLink: true })
    } finally {
      setBusy(false)
    }
  }

  /** Always opens WhatsApp; refreshes the PDF first if the answers changed. */
  const sendToWhatsapp = async () => {
    if (busy) return
    setFlowStatus(null)
    if (!pdfBlob || pdfKey !== requestKey()) {
      setBusy(true)
      try {
        applyPdf(await generateProjectRequestPdf({ state, files, reference, prepared: new Date() }))
      } catch {
        setBusy(false)
        setFlowStatus({ text: 'The project document could not be refreshed. Please try again.', tone: 'error' })
        return
      }
      setBusy(false)
    }
    openWhatsapp()
    setFlowStatus({
      text: `WhatsApp should now be open at ${QUOTE_WHATSAPP} with your message ready. Attach the project PDF (${pdfFileName(reference)}) and any original reference files, then press Send. Nothing has been sent yet.`,
      tone: 'info',
      showWaLink: true,
    })
  }

  const submitToDashboard = async () => {
    if (submitting || submissionResult) return
    setSubmitting(true)
    setSubmissionError(null)
    try {
      const doc = pdfBlob ? null : await generateProjectRequestPdf({ state, files, reference, prepared: new Date() })
      const blob = doc ? doc.output('blob') : pdfBlob!
      if (doc) applyPdf(doc)
      const attachments = await Promise.all(files.map(async (file) => ({
        name: file.name,
        type: file.type,
        size: file.size,
        base64: await blobToBase64(file),
      })))
      const result = await submitEnquiry({
        clientRequestId,
        projectType: state.projectType,
        projectLabel: projectLabel(state),
        title: state.title,
        description: [state.details, state.notes].map((value) => value.trim()).filter(Boolean).join('\n'),
        specifications: sectionRows(state, files).map(([label, value]) => ({ label, value })),
        customerName: state.name,
        phone: state.phone,
        email: state.email,
        company: state.company,
        location: [state.country, state.county, state.town, state.siteLocation]
          .map((value) => value.trim()).filter(Boolean).join(', '),
        urgent: state.urgent,
        files: attachments,
        pdf: { filename: pdfFileName(reference), base64: await blobToBase64(blob) },
      })
      setSubmissionResult(result)
    } catch (caught) {
      setSubmissionError(caught instanceof Error
        ? caught.message
        : 'Your request could not be submitted. Your details are still on this page — please try again or use WhatsApp.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <SEO
        title='Smart quote builder — Kens Metal Industries'
        description='Describe your metal project step by step and send a structured quotation enquiry to the Kens Metal Industries sales desk on WhatsApp.'
        path='/quote-builder'
        image='/images/hero-1400.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Quote builder' }]}
        label='Enquiries / project intake'
        title='Start your project'
        lead='Tell us what you need in a few guided steps. We will prepare a clear enquiry for the sales desk.'
        aside={[
          { label: 'Steps', value: String(STEPS.length).padStart(2, '0') },
          { label: 'WhatsApp', value: QUOTE_WHATSAPP },
          { label: 'Material quote', value: <Link to="/quote">Use the stock form</Link> },
        ]}
      />

      <section className='section-sm'>
        <div className='container'>
          <nav className='qb-progress' aria-label='Quote builder progress'>
            {STEPS.map((label, index) => (
              <button
                type='button'
                key={label}
                className={`qb-progress-step${index === step ? ' is-current' : ''}${index < step ? ' is-complete' : ''}`}
                aria-current={index === step ? 'step' : undefined}
                disabled={index > step}
                onClick={() => goTo(index)}
              >
                <span className='qb-progress-num'>{index < step ? <Check size={14} aria-hidden='true' /> : String(index + 1).padStart(2, '0')}</span>
                <span>{STEP_LABELS[label] ?? label}</span>
              </button>
            ))}
          </nav>

          <div className='qb-layout'>
            <div className='qb-main'>
              <div className='qb-panel'>
                {step === 0 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 01 / project type</span>
                    <h2>What do you need done?</h2>
                    <p className='qb-intro'>Choose the closest match. These are enquiry categories based on the services Kens Metal already offers.</p>
                    <div className='qb-type-grid'>
                      {PROJECT_TYPES.map((type) => (
                        <button
                          type='button'
                          key={type.id}
                          className={`qb-type-card${state.projectType === type.id ? ' is-selected' : ''}`}
                          aria-pressed={state.projectType === type.id}
                          onClick={() => update('projectType', type.id)}
                        >
                          <div className='qb-type-media'>
                            <Picture name={type.image} widths={type.widths} alt='' sizes='(max-width: 700px) 45vw, 18vw' width={520} height={390} />
                          </div>
                          <span className='qb-type-name'>{type.label}</span>
                          <span className='qb-type-desc'>{type.description}</span>
                        </button>
                      ))}
                    </div>
                    {errors.projectType && <p className='qb-error'>{errors.projectType}</p>}
                    {state.projectType === 'other' && (
                      <div className='qb-field'>
                        <label className='field-label' htmlFor='qb-other-type'>Describe your project</label>
                        <input id='qb-other-type' value={state.otherType} onChange={(event) => update('otherType', event.target.value)} placeholder='e.g. repair of a steel gate frame' />
                        {errors.otherType && <span className='qb-error'>{errors.otherType}</span>}
                      </div>
                    )}
                  </div>
                )}

                {step === 1 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 02 / specifications</span>
                    <h2>Describe the work</h2>
                    <p className='qb-intro'>Give as much detail as you can. Leave anything you are unsure of blank.</p>
                    <div className='qb-fields'>
                      <TextField id='qb-title' label='Project title or short description' value={state.title} onChange={(value) => update('title', value)} error={errors.title} placeholder='e.g. laser cut 12 mm mild steel plates' />
                      {hasField('quantity') && <TextField id='qb-quantity' label='Quantity' value={state.quantity} onChange={(value) => update('quantity', value)} optional placeholder='e.g. 20 pieces' />}
                      {hasField('width') && <TextField id='qb-width' label='Width' value={state.width} onChange={(value) => update('width', value)} optional placeholder='mm' />}
                      {hasField('height') && <TextField id='qb-height' label='Height' value={state.height} onChange={(value) => update('height', value)} optional placeholder='mm' />}
                      {hasField('length') && <TextField id='qb-length' label='Length' value={state.length} onChange={(value) => update('length', value)} optional placeholder='mm or m' />}
                      {hasField('thickness') && <TextField id='qb-thickness' label='Thickness' value={state.thickness} onChange={(value) => update('thickness', value)} optional placeholder='mm' />}
                      {hasField('sampleQuantity') && <TextField id='qb-sample-quantity' label={METHOD_LABELS.sampleQuantity} value={state.sampleQuantity} onChange={(value) => update('sampleQuantity', value)} optional placeholder='e.g. 3 samples' />}
                      {hasField('method') && currentType?.methodOptions && (
                        <SelectField
                          id='qb-method'
                          label={currentType.methodLabel ?? METHOD_LABELS.method}
                          value={state.method}
                          onChange={(value) => update('method', value)}
                          options={currentType.methodOptions}
                          placeholder='Select or leave blank'
                          optional
                        />
                      )}
                      {hasField('material') && <SelectField id='qb-material' label='Material preference' value={state.material} onChange={(value) => update('material', value)} options={MATERIAL_OPTIONS} placeholder='Select or leave blank' optional />}
                      {hasField('finish') && <SelectField id='qb-finish' label='Finish or coating' value={state.finish} onChange={(value) => update('finish', value)} options={FINISH_OPTIONS} placeholder='Select or leave blank' optional />}
                      <SelectField id='qb-installation' label='Installation required' value={state.installation} onChange={(value) => update('installation', value)} options={INSTALLATION_OPTIONS} placeholder='Select an option' optional />
                      {hasField('details') && (
                        <div className='field qb-field qb-field-wide'>
                          <label className='field-label' htmlFor='qb-details'>Additional project details <span className='optional'>(optional)</span></label>
                          <textarea id='qb-details' rows={4} value={state.details} onChange={(event) => update('details', event.target.value)} placeholder='Design notes, tolerances, drawings or anything else that helps' />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 03 / location &amp; timing</span>
                    <h2>Where and when?</h2>
                    <p className='qb-intro'>Approximate location is enough at this stage. No full address is needed.</p>
                    <div className='qb-fields'>
                      <TextField id='qb-country' label='Country' value={state.country} onChange={(value) => update('country', value)} />
                      <TextField id='qb-county' label='County' value={state.county} onChange={(value) => update('county', value)} optional placeholder='e.g. Nairobi' />
                      <TextField id='qb-town' label='Town or area' value={state.town} onChange={(value) => update('town', value)} optional placeholder='e.g. Industrial Area' />
                      <TextField id='qb-site' label='Installation location' value={state.siteLocation} onChange={(value) => update('siteLocation', value)} optional placeholder='Site name or area' />
                      <SelectField id='qb-timeline' label='Desired timeline' value={state.timeline} onChange={(value) => update('timeline', value)} options={TIMELINE_OPTIONS} placeholder='Select or leave blank' optional />
                      <SelectField id='qb-sitevisit' label='Preferred site visit' value={state.siteVisit} onChange={(value) => update('siteVisit', value)} options={INSTALLATION_OPTIONS} placeholder='Select or leave blank' optional />
                      <label className='qb-check' htmlFor='qb-urgent'>
                        <input id='qb-urgent' type='checkbox' checked={state.urgent} onChange={(event) => update('urgent', event.target.checked)} />
                        <span>This project is urgent</span>
                      </label>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 04 / references</span>
                    <h2>Add reference files</h2>
                    <p className='qb-intro'>Photos, sketches or drawings help the sales desk understand the job. Files stay on your device.</p>
                    <div
                      className='qb-dropzone'
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={onDrop}
                    >
                      <Upload size={22} aria-hidden='true' />
                      <label htmlFor='qb-files' className='qb-upload-label'>Choose files</label>
                      <input id='qb-files' type='file' multiple accept='image/jpeg,image/png,image/webp,application/pdf' onChange={onInputFiles} className='sr-only' />
                      <span>or drag and drop here · JPG, PNG, WebP, PDF · max 10 MB each</span>
                    </div>
                    {fileError && <p className='qb-error'>{fileError}</p>}
                    {files.length > 0 && (
                      <ul className='qb-file-list'>
                        {files.map((file, index) => (
                          <li key={`${file.name}-${index}`}>
                            <span>{file.name}</span>
                            <span className='qb-file-size'>{formatFileSize(file.size)}</span>
                            <button type='button' onClick={() => setFiles((previous) => previous.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`}>
                              <X size={16} aria-hidden='true' />
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <p className='qb-note'>Reference files are not uploaded by this website. You will need to attach them manually in WhatsApp after the message opens.</p>
                  </div>
                )}

                {step === 4 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 05 / your details</span>
                    <h2>How should we reach you?</h2>
                    <p className='qb-intro'>We only collect what the sales desk needs to discuss your enquiry.</p>
                    <div className='qb-fields'>
                      <TextField id='qb-name' label='Full name' value={state.name} onChange={(value) => update('name', value)} error={errors.name} placeholder='e.g. John Smith' />
                      <TextField id='qb-phone' label='Phone number' value={state.phone} onChange={(value) => update('phone', value)} error={errors.phone} placeholder='+254 751 914171' type='tel' />
                      <TextField id='qb-email' label='Email' value={state.email} onChange={(value) => update('email', value)} error={errors.email} placeholder='name@company.co.ke' type='email' optional />
                      <TextField id='qb-company' label='Company' value={state.company} onChange={(value) => update('company', value)} optional placeholder='Company name' />
                      <SelectField id='qb-contact-method' label='Preferred contact method' value={state.contactMethod} onChange={(value) => update('contactMethod', value)} options={CONTACT_METHODS} />
                      <div className='field qb-field qb-field-wide'>
                        <label className='field-label' htmlFor='qb-notes'>Additional notes <span className='optional'>(optional)</span></label>
                        <textarea id='qb-notes' rows={3} value={state.notes} onChange={(event) => update('notes', event.target.value)} placeholder='Anything else we should know' />
                      </div>
                    </div>
                  </div>
                )}

                {step === 5 && (
                  <div key={step} className='qb-step'>
                    <span className='mono-label'>Step 06 / review</span>
                    <h2>Review your request</h2>
                    <p className='qb-intro'>Check the details below. You can go back to any step to make changes.</p>
                    <div className='qb-review'>
                      <div className='qb-review-head'>
                        <h3>Entered information</h3>
                        <button type='button' className='qb-link-btn' onClick={() => goTo(1)}>Edit details</button>
                      </div>
                      <QuoteSummary state={state} files={files} grouped />
                      {files.length > 0 && (
                        <div className='qb-review-files'>
                          <span className='field-label'>Reference files</span>
                          <ul>{files.map((file, index) => <li key={`${file.name}-${index}`}>{file.name} ({formatFileSize(file.size)})</li>)}</ul>
                        </div>
                      )}
                    </div>
                    <div className='qb-submit qb-dashboard-submit'>
                      <h3>Enquiry desk</h3>
                      {backendMode === 'unconfigured' ? (
                        <p className='qb-note'>
                          The enquiry system is not configured for this deployment. You can still
                          generate your PDF and send the request to the sales desk on WhatsApp.
                        </p>
                      ) : (
                        <>
                          <p className='qb-note'>
                            Store this request for the Kens Metal sales desk. The WhatsApp option
                            below remains available and is separate.
                          </p>
                          {backendMode === 'dev' && (
                            <p className='qb-note'>Development mode: this request is stored only in this browser.</p>
                          )}
                          {submissionError && <p className='qb-error' role='alert'>{submissionError}</p>}
                          {submissionResult ? (
                            <p className='qb-status' role='status'>
                              Request received. Your reference is <strong>{submissionResult.reference}</strong>.
                              {submissionResult.warnings.length > 0 && ` ${submissionResult.warnings.join(' ')}`}
                            </p>
                          ) : (
                            <button type='button' className='btn btn-outline btn-block' onClick={submitToDashboard} disabled={submitting}>
                              {submitting ? 'Submitting your request…' : 'Submit enquiry to Kens Metal'}
                            </button>
                          )}
                        </>
                      )}
                    </div>
                    <div className='qb-submit'>
                      <h3>Project request document</h3>
                      <p className='qb-note'>
                        A printable A4 summary is generated on your device from the details above.
                        It contains no prices, approvals or signatures.
                      </p>
                      {pdfError && <p className='qb-error' role='alert'>{pdfError}</p>}
                      {!pdfUrl ? (
                        <button type='button' className='btn btn-signal btn-block qb-generate' onClick={generatePdf}>
                          Generate Project Request
                        </button>
                      ) : (
                        <>
                          <div className='qb-pdf-actions'>
                            <a className='btn btn-outline' href={pdfUrl} target='_blank' rel='noreferrer'>Preview PDF</a>
                            <button type='button' className='btn btn-outline' onClick={downloadPdf} disabled={busy}>Download PDF</button>
                            {shareSupported && (
                              <button type='button' className='btn btn-outline' onClick={shareProjectRequest} disabled={busy}>
                                Share Project Request
                              </button>
                            )}
                          </div>
                          <button
                            type='button'
                            className='btn btn-signal btn-block qb-whatsapp-cta'
                            onClick={sendToWhatsapp}
                            disabled={busy}
                          >
                            {busy ? 'Preparing your request…' : 'Send Request to Kens Metal'}
                            <ArrowUpRight size={16} aria-hidden='true' />
                          </button>
                          <p className='qb-note'>
                            This opens WhatsApp at {QUOTE_WHATSAPP} with your message ready.
                            Download or share the PDF above, attach it and your reference files,
                            then press Send. WhatsApp does not attach files automatically.
                          </p>
                        </>
                      )}
                      {flowStatus && (
                        <p
                          className={`qb-status${flowStatus.tone === 'error' ? ' is-error' : ''}`}
                          role={flowStatus.tone === 'error' ? 'alert' : 'status'}
                        >
                          {flowStatus.text}
                          {flowStatus.showWaLink && (
                            <> <a href={whatsappUrl} target='_blank' rel='noreferrer'>Open WhatsApp link</a>.</>
                          )}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                <div className='qb-actions'>
                  {step > 0 && (
                    <button type='button' className='btn btn-outline' onClick={back}>
                      <ArrowLeft size={16} aria-hidden='true' />
                      Back
                    </button>
                  )}
                  {step < STEPS.length - 1 && (
                    <button type='button' className='btn btn-signal' onClick={next}>
                      Continue
                      <ArrowRight size={16} aria-hidden='true' />
                    </button>
                  )}
                </div>
              </div>
            </div>

            <aside className='qb-summary-panel' aria-label='Live project summary'>
              <span className='mono-label'>Live summary</span>
              <h3>Your request</h3>
              <QuoteSummary state={state} files={files} />
              <p className='qb-note'>Nothing is sent until you review and send the message in WhatsApp.</p>
            </aside>
          </div>

          <details className='qb-summary-mobile'>
            <summary>View project summary</summary>
            <QuoteSummary state={state} files={files} />
          </details>
        </div>
      </section>
    </>
  )
}
