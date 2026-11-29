import { useEffect, useState, type ChangeEvent, type DragEvent } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Upload, X } from 'lucide-react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { Picture } from '../components/Picture'
import { QuoteSummary } from '../components/QuoteSummary'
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
} from '../data/quoteBuilder'
import { createRequestReference, buildQuoteWhatsappUrl, buildShareText } from '../utils/quoteBuilder'
import { downloadProjectRequest, generateProjectRequestPdf, pdfFileName } from '../utils/projectRequestPdf'
import {
  formatFileSize,
  initialQuoteState,
  validateFiles,
  validateStep,
  type QuoteState,
} from '../utils/quoteBuilder'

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
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [pdfError, setPdfError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [flowStatus, setFlowStatus] = useState<{
    text: string
    tone: 'info' | 'error'
    showWaLink?: boolean
  } | null>(null)

  useEffect(() => () => { if (pdfUrl) URL.revokeObjectURL(pdfUrl) }, [pdfUrl])

  const currentType = PROJECT_TYPES.find((item) => item.id === state.projectType)
  const hasField = (field: string) => currentType?.specFields.includes(field) ?? false
  const whatsappUrl = buildQuoteWhatsappUrl(state, reference, files.length > 0)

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

  const generatePdf = async () => {
    setPdfError(null)
    setFlowStatus(null)
    try {
      const previousUrl = pdfUrl
      const doc = await generateProjectRequestPdf({ state, files, reference, prepared: new Date() })
      const blob = doc.output('blob')
      setPdfBlob(blob)
      setPdfUrl(URL.createObjectURL(blob))
      if (previousUrl) URL.revokeObjectURL(previousUrl)
      setFlowStatus({ text: 'PDF generated. Preview or download it, then send your request.', tone: 'info' })
    } catch {
      setPdfError('The project request could not be generated. Please try again.')
    }
  }

  const downloadPdf = () => {
    if (!pdfBlob) return
    try {
      downloadProjectRequest(pdfBlob, reference)
      setFlowStatus({
        text: `Download requested: ${pdfFileName(reference)}. Check your downloads. Nothing has been sent.`,
        tone: 'info',
      })
    } catch {
      setFlowStatus({ text: 'The download could not start. Please try Download PDF again.', tone: 'error' })
    }
  }

  const openWhatsapp = () => Boolean(window.open(whatsappUrl, '_blank', 'noopener,noreferrer'))

  const fallbackHandoff = () => {
    try {
      if (!pdfBlob) throw new Error('No generated PDF')
      downloadProjectRequest(pdfBlob, reference)
    } catch {
      setFlowStatus({
        text: 'The PDF could not be downloaded. Try Download PDF again, then open WhatsApp to attach it.',
        tone: 'error',
        showWaLink: true,
      })
      return
    }
    const opened = openWhatsapp()
    setFlowStatus({
      text: `Download started for ${pdfFileName(reference)}. ${opened ? 'WhatsApp should now be open' : 'If WhatsApp did not open, use the link below'} with your message ready. Attach the PDF and any original reference files, then press Send. Nothing has been sent yet.`,
      tone: 'info',
      showWaLink: !opened,
    })
  }

  const sendRequest = async () => {
    if (!pdfBlob || sending) return
    setFlowStatus(null)
    setSending(true)
    const file = new File([pdfBlob], pdfFileName(reference), { type: 'application/pdf' })
    const shareSupported = typeof navigator !== 'undefined'
      && typeof navigator.share === 'function'
      && typeof navigator.canShare === 'function'
    let canShareFile = false
    if (shareSupported) {
      try {
        canShareFile = navigator.canShare?.({ files: [file] }) === true
      } catch {
        canShareFile = false
      }
    }
    if (!canShareFile) {
      fallbackHandoff()
      setSending(false)
      return
    }
    try {
      await navigator.share({
        files: [file],
        title: 'Project request — Kens Metal Industries',
        text: buildShareText(state, reference, files.length > 0),
      })
      setFlowStatus({
        text: 'Your PDF and message were handed to the share sheet. If WhatsApp was chosen, review the draft there and press Send. Nothing has been sent by this website.',
        tone: 'info',
      })
    } catch (error) {
      if ((error as Error).name === 'AbortError') {
        setFlowStatus({
          text: 'Sharing was cancelled. Nothing was sent. You can download the PDF and open WhatsApp instead.',
          tone: 'info',
          showWaLink: true,
        })
      } else {
        fallbackHandoff()
      }
    } finally {
      setSending(false)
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
                <span>{label}</span>
              </button>
            ))}
          </nav>

          <div className='qb-layout'>
            <div className='qb-main'>
              <div className='qb-panel'>
                {step === 0 && (
                  <div>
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
                  <div>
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
                  <div>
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
                  <div>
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
                  <div>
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
                  <div>
                    <span className='mono-label'>Step 06 / review</span>
                    <h2>Review your request</h2>
                    <p className='qb-intro'>Check the details below. You can go back to any step to make changes.</p>
                    <div className='qb-review'>
                      <QuoteSummary state={state} files={files} />
                      {files.length > 0 && (
                        <div className='qb-review-files'>
                          <span className='field-label'>Reference files</span>
                          <ul>{files.map((file, index) => <li key={`${file.name}-${index}`}>{file.name} ({formatFileSize(file.size)})</li>)}</ul>
                        </div>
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
                            <button type='button' className='btn btn-outline' onClick={downloadPdf}>Download PDF</button>
                          </div>
                          <button
                            type='button'
                            className='btn btn-signal btn-block qb-whatsapp-cta'
                            onClick={sendRequest}
                            disabled={sending}
                          >
                            {sending ? 'Preparing your request…' : 'Send Request to Kens Metal'}
                            <ArrowUpRight size={16} aria-hidden='true' />
                          </button>
                          <p className='qb-note'>
                            On supported devices the PDF and message open in the share sheet.
                            Otherwise the PDF downloads and WhatsApp opens with the message ready.
                            You choose the destination and press Send.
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
