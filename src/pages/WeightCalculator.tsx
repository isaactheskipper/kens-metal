import { useMemo, useState, type FormEvent } from 'react'
import { SEO } from '../components/SEO'
import { PageHero } from '../components/PageHero'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Calculator, Info } from 'lucide-react'
import {
  METALS,
  SHAPES,
  calculateWeight,
  getMetal,
  getShape,
  type CalculationResult,
  type DimensionField,
  type Unit,
} from '../utils/weightCalculator'

type FieldState = { value: string; unit: Unit }

function initialFields(shapeValue: string): Record<string, FieldState> {
  const shape = getShape(shapeValue)
  const fields: Record<string, FieldState> = {}
  for (const field of shape?.fields ?? []) fields[field.key] = { value: '', unit: field.defaultUnit }
  return fields
}

const formatDimensions = (fields: Record<string, FieldState>, shape: DimensionField[]) =>
  shape
    .map((field) => {
      const entry = fields[field.key]
      return entry?.value ? `${field.label}: ${entry.value} ${entry.unit}` : null
    })
    .filter(Boolean)
    .join(' · ')

export default function WeightCalculator() {
  const [metalValue, setMetalValue] = useState('mild-steel')
  const [shapeValue, setShapeValue] = useState('round')
  const [pieces, setPieces] = useState('1')
  const [fields, setFields] = useState<Record<string, FieldState>>(() => initialFields('round'))
  const [result, setResult] = useState<CalculationResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const metal = getMetal(metalValue)!
  const shape = getShape(shapeValue)!
  const shapeFields = useMemo(() => shape.fields, [shape])
  const summary = formatDimensions(fields, shapeFields)

  const updateField = (key: string, patch: Partial<FieldState>) => {
    setFields((current) => ({ ...current, [key]: { ...current[key], ...patch } }))
  }

  const handleShapeChange = (value: string) => {
    setShapeValue(value)
    setFields(initialFields(value))
    setResult(null)
    setError(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError(null)
    setResult(null)

    try {
      const dimensions: CalculationInputDimensions = {}
      for (const field of shapeFields) {
        const entry = fields[field.key]
        dimensions[field.key] = {
          value: Number(entry?.value),
          unit: entry?.unit ?? field.defaultUnit,
        }
      }
      const calculated = calculateWeight({
        metal,
        shape: shape.value,
        dimensions,
        pieces: Number(pieces),
      })
      setResult(calculated)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Check the entered dimensions.')
    }
  }

  return (
    <>
      <SEO
        title='Weight calculator — Kens Metal Industries'
        description='Estimate the theoretical weight of round, square, flat, hollow and hexagon metal sections using verified Kens Metal material densities.'
        path='/weight-calculator'
        image='/images/hero-1400.webp'
      />

      <PageHero
        breadcrumbs={[{ label: 'Home', to: '/' }, { label: 'Weight calculator' }]}
        label='Tools / engineering'
        title='Weight calculator'
        lead='Estimate theoretical weight from the material, section shape and dimensions. Results are indicative and should be confirmed with the sales desk.'
        aside={[
          { label: 'Metals', value: '17 options' },
          { label: 'Shapes', value: String(SHAPES.length).padStart(2, '0') },
          { label: 'Result', value: 'Kilograms' },
        ]}
      />

      <section className="section-sm">
        <div className="container calc-layout">
          <form className="calc-panel" onSubmit={handleSubmit}>
            <div className="calc-panel-head">
              <span className="mono-label">Step by step</span>
              <h2>Calculate section weight</h2>
              <p>Select a metal and section shape, then enter the dimensions in your preferred units.</p>
            </div>

            <div className="calc-grid">
              <div className="field">
                <label className="field-label" htmlFor="calc-metal">01 · Metal</label>
                <select
                  id="calc-metal"
                  value={metalValue}
                  onChange={(event) => { setMetalValue(event.target.value); setResult(null) }}
                >
                  {METALS.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label className="field-label" htmlFor="calc-shape">02 · Shape</label>
                <select
                  id="calc-shape"
                  value={shapeValue}
                  onChange={(event) => handleShapeChange(event.target.value)}
                >
                  {SHAPES.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div className="field calc-span-2">
                <label className="field-label" htmlFor="calc-pieces">03 · Number of pieces</label>
                <input
                  id="calc-pieces"
                  type="number"
                  min="1"
                  step="1"
                  inputMode="numeric"
                  value={pieces}
                  onChange={(event) => setPieces(event.target.value)}
                />
              </div>
            </div>

            <div className="calc-dimensions">
              <span className="mono-label">Dimensions · {shape.label}</span>
              <div className="calc-grid">
                {shapeFields.map((field) => (
                  <div className="field calc-span-2" key={field.key}>
                    <label className="field-label" htmlFor={`calc-${field.key}`}>{field.label}</label>
                    <div className="calc-dimension-row">
                      <input
                        id={`calc-${field.key}`}
                        type="number"
                        min="0"
                        step="any"
                        inputMode="decimal"
                        placeholder="0"
                        value={fields[field.key]?.value ?? ''}
                        onChange={(event) => updateField(field.key, { value: event.target.value })}
                      />
                      <select
                        aria-label={`${field.label} unit`}
                        value={fields[field.key]?.unit ?? field.defaultUnit}
                        onChange={(event) => updateField(field.key, { unit: event.target.value as Unit })}
                      >
                        {field.units.map((unit) => (
                          <option key={unit} value={unit}>{unit === 'in' ? 'inch' : unit}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {error && <p className="form-alert" role="alert">{error}</p>}

            <button type="submit" className="btn btn-signal btn-block calc-submit">
              <Calculator size={17} aria-hidden="true" />
              Calculate weight
            </button>
          </form>

          <aside className="calc-result" aria-live="polite">
            <span className="mono-label">Estimated result</span>
            <h2>{result ? `${result.totalWeightKg.toFixed(2)} kg` : '— kg'}</h2>
            <p className="calc-result-note">
              {result ? 'Total approximate weight for the entered quantity.' : 'Enter the dimensions and calculate to see the result.'}
            </p>

            {result && (
              <dl className="calc-result-list">
                <div><dt>Unit weight</dt><dd>{result.unitWeightKg.toFixed(3)} kg</dd></div>
                <div><dt>Total weight</dt><dd>{result.totalWeightKg.toFixed(2)} kg</dd></div>
                <div><dt>Material</dt><dd>{metal.label}</dd></div>
                <div><dt>Shape</dt><dd>{shape.label}</dd></div>
                <div><dt>Quantity</dt><dd>{result.pieces} {result.pieces === 1 ? 'piece' : 'pieces'}</dd></div>
                {summary && <div><dt>Dimensions</dt><dd>{summary}</dd></div>}
                <div><dt>Density used</dt><dd>{result.density.toFixed(3)} g/cm³</dd></div>
              </dl>
            )}

            <div className="calc-info">
              <Info size={16} aria-hidden="true" />
              <p>
                Theoretical weight only. Actual weight varies with tolerances, alloy composition
                and manufacturing process. Confirm requirements with the sales desk.
              </p>
            </div>

            <Link to="/contact" className="link-arrow calc-result-link">
              Confirm with the sales desk
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>
    </>
  )
}

type CalculationInputDimensions = Parameters<typeof calculateWeight>[0]['dimensions']
