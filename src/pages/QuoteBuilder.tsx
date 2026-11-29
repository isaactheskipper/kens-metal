import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, CheckCircle2, Upload, X } from 'lucide-react'
import { SEO } from '../components/SEO.tsx'
import { PageHero } from '../components/PageHero.tsx'
import { Picture } from '../components/Picture.tsx'
import { QuoteSummary } from '../components/QuoteSummary.tsx'
import { SearchableSelect } from '../components/SearchableSelect.tsx'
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
import { createRequestReference, buildQuoteWhatsappUrl, sectionRows, projectLabel, validateAll, firstErrorStep } from '../utils/quoteBuilder.ts'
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
import { KENYA_COUNTIES, townsForCounty, areasForLocation } from '../data/locations.ts'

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
  const [savedReference, setSavedReference] = useState<string | null>(null)
  const [submissionResult, setSubmissionResult] = useState<{ reference: string; warnings: string[] } | null>(null)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [flowStatus, setFlowStatus] = useState<{
    text: string
    tone: 'info' | 'error'
    showWaLink?: boolean
  } | null>(null)
  const [formError, setFormError] = useState<string | null>(null)

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl) }, [pdfUrl])

  const currentType = PROJECT_TYPES.find((item) => item.id === state.projectType)
  const hasField = (field: string) => currentType?.specFields.includes(field) ?? false
  const whatsappUrl = buildQuoteWhatsappUrl(state, savedReference ?? reference, files.length > 0)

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
  }

  const openWhatsapp = (url: string) => {
    const link = document.createElement('a')
    link.href = url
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

  /** The single final action: validate, save to the enquiry system, then optionally open WhatsApp. */
  const sendRequest = async () => {
    if (submitting || busy || submissionResult) return
    setFormError(null)
    setFlowStatus(null)
    setSubmissionError(null)
    const found = validateAll(state)
    if (Object.keys(found).length) {
      setErrors(found)
      setStep(firstErrorStep(found))
      setFormError('Please correct the highlighted fields before sending your request.')
      window.scrollTo({ top: 0, behavior: 'auto' })
      return
    }
    setSubmitting(true)
    try {
      const doc = await generateProjectRequestPdf({ state, files, reference, prepared: new Date() })
      applyPdf(doc)
      const blob = doc.output('blob')

      if (backendMode === 'unconfigured') {
        openWhatsapp(buildQuoteWhatsappUrl(state, reference, files.length > 0))
        setFlowStatus({
          text: 'The enquiry system is not configured for this deployment, so your request was not stored. WhatsApp opened with your message — please send it and attach the PDF.',
          tone: 'error',
          showWaLink: true,
        })
        return
      }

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
        county: state.county,
        town: state.town,
        siteLocation: state.siteLocation,
        urgent: state.urgent,
        files: attachments,
        pdf: { filename: pdfFileName(reference), base64: await blobToBase64(blob) },
      })
      setSavedReference(result.reference)
      setSubmissionResult(result)

      const savedWaUrl = buildQuoteWhatsappUrl(state, result.reference, files.length > 0)
      try {
        openWhatsapp(savedWaUrl)
        setFlowStatus({
          text: `Your request is saved at Kens Metal (reference ${result.reference}). WhatsApp is optional and should now be open with the message ready — you still need to press Send there.`,
          tone: 'info',
          showWaLink: true,
        })
      } catch {
        setFlowStatus({
          text: `Your request is saved at Kens Metal (reference ${result.reference}). WhatsApp could not be opened; use the optional link below if you still want to notify the team.`,
          tone: 'info',
          showWaLink: true,
        })
      }
    } catch (caught) {
      setSubmissionError(caught instanceof Error
        ? caught.message
        : 'Your request could not be saved. Your details are still on this page — please try again.')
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
                {(formError || submissionError) && (
                  <p className='qb-validation-summary' role='alert'>{formError ?? submissionError}</p>
                )}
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
                      <SearchableSelect
                        id='qb-county'
                        label='County'
                        value={state.county}
                        options={[...KENYA_COUNTIES]}
                        placeholder='Select a county'
                        error={errors.county}
                        onChange={(value) => {
                          update('county', value)
                          if (value !== state.county) {
                            update('town', '')
                            update('siteLocation', '')
                          }
                        }}
                      />
                      <SearchableSelect
                        id='qb-town'
                        label='Town / city'
                        value={state.town}
                        options={townsForCounty(state.county)}
                        placeholder={state.county ? 'Select a town / city' : 'Select a county first'}
                        error={errors.town}
                        hint={state.county ? undefined : 'Choose a county to see available towns.'}
                        onChange={(value) => {
                          update('town', value)
                          if (value !== state.town) update('siteLocation', '')
                        }}
                      />
                      <SearchableSelect
                        id='qb-site'
                        label='Installation location'
                        value={state.siteLocation}
                        options={areasForLocation(state.county, state.town)}
                        placeholder='Choose or describe the site'
                        optional
                        allowCustom
                        hint='Choose a known area or type your own description.'
                        onChange={(value) => update('siteLocation', value)}
                      />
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
                    <p className='qb-note'>Reference files are uploaded with your request when you press Send. You can also attach them manually in WhatsApp if you choose to send a message.</p>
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
                    {submissionResult && savedReference ? (
                      <div className='qb-submit qb-success'>
                        <CheckCircle2 size={30} aria-hidden='true' />
                        <h3>Request received</h3>
                        <p>Kens Metal has received your project request and saved it safely.</p>
                        <p className='qb-success-ref'>Enquiry reference: <strong>{savedReference}</strong></p>
                        {submissionResult.warnings.length > 0 && (
                          <p className='qb-note'>{submissionResult.warnings.join(' ')}</p>
                        )}
                        <p className='qb-note'>
                          WhatsApp is optional — your request is already saved. If it opened,
                          please review the message and press Send yourself.
                        </p>
                        {flowStatus && (
                          <p className={`qb-status${flowStatus.tone === 'error' ? ' is-error' : ''}`} role='status'>
                            {flowStatus.text}
                            {flowStatus.showWaLink && (
                              <> <a href={whatsappUrl} target='_blank' rel='noreferrer'>Open WhatsApp link</a>.</>
                            )}
                          </p>
                        )}
                        {pdfUrl && (
                          <div className='qb-pdf-actions'>
                            <a className='btn btn-outline' href={pdfUrl} target='_blank' rel='noreferrer'>Preview PDF</a>
                            <button type='button' className='btn btn-outline' onClick={downloadPdf} disabled={busy}>Download PDF</button>
                          </div>
                        )}
                        <div className='qb-success-actions'>
                          <a className='btn btn-outline' href={whatsappUrl} target='_blank' rel='noreferrer'>
                            Open WhatsApp (optional)
                            <ArrowUpRight size={16} aria-hidden='true' />
                          </a>
                          <Link className='btn btn-signal' to='/'>Return to website</Link>
                        </div>
                      </div>
                    ) : (
                      <div className='qb-submit'>
                        <p className='qb-note'>
                          Your request is saved to the Kens Metal enquiry desk first. WhatsApp then
                          opens with a prepared message — it is entirely optional.
                        </p>
                        {backendMode === 'dev' && (
                          <p className='qb-note'>Development mode: this request is stored only in this browser.</p>
                        )}
                        {backendMode === 'unconfigured' && (
                          <p className='qb-note'>
                            The enquiry system is not configured for this deployment, so your request
                            cannot be stored here. WhatsApp remains available as a fallback.
                          </p>
                        )}
                        <button
                          type='button'
                          className='btn btn-signal btn-block qb-whatsapp-cta'
                          onClick={sendRequest}
                          disabled={submitting || busy}
                        >
                          {submitting ? (
                            <><span className='qb-spinner' aria-hidden='true' /> Saving your request…</>
                          ) : (
                            <>Send Request to Kens Metal <ArrowUpRight size={16} aria-hidden='true' /></>
                          )}
                        </button>
                        <p className='qb-note'>
                          You will see a confirmation with your reference once the request is saved.
                          Nothing is sent automatically.
                        </p>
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
                    )}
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
              <p className='qb-note'>Your request is saved first; WhatsApp is optional.</p>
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
