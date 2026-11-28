/**
 * Weight calculator — based on the verified options on kensmetal.co.ke/weight-calculator.html.
 *
 * Metals are grouped into the six families used by the original calculator.
 * Densities (g/cm³) are taken from the original calculator's square/flat factors,
 * which are the raw material densities. Other shapes use the geometrically
 * correct cross-sectional area multiplier: round π/4, square/flat 1,
 * hollow tube π/4 × (OD² − ID²), and hexagon √3/2 × across-flats².
 * These agree with the original calculator's shape factors.
 */

export type MetalFamily = 'steel' | 'stainless' | 'aluminium' | 'brass' | 'bronze' | 'copper'
export type Shape = 'round' | 'square' | 'flat' | 'hollow' | 'hexagon'
export type Unit = 'mm' | 'in' | 'ft' | 'm'

export type MetalOption = {
  value: string
  label: string
  family: MetalFamily
}

export type ShapeOption = {
  value: Shape
  label: string
  fields: DimensionField[]
}

export type DimensionField = {
  key: 'diameter' | 'width' | 'thickness' | 'outerDiameter' | 'innerDiameter' | 'acrossFlats' | 'length'
  label: string
  units: Unit[]
  defaultUnit: Unit
}

export const METALS: MetalOption[] = [
  { value: 'aluminium-6063', label: 'Aluminium 6063', family: 'aluminium' },
  { value: 'aluminium-1050', label: 'Aluminium 1050', family: 'aluminium' },
  { value: 'aluminium-7075', label: 'Aluminium 7075', family: 'aluminium' },
  { value: 'brass', label: 'Brass', family: 'brass' },
  { value: 'phosphor-bronze', label: 'Phosphorous bronze', family: 'bronze' },
  { value: 'aluminium-bronze', label: 'Aluminium bronze', family: 'bronze' },
  { value: 'bronze-lg2', label: 'Bronze LG2', family: 'bronze' },
  { value: 'copper', label: 'Copper', family: 'copper' },
  { value: 'carbon-hollow-bar', label: 'Carbon steel hollow bar', family: 'steel' },
  { value: 'd2', label: 'Cold work tool steel D2', family: 'steel' },
  { value: 'h13', label: 'Hot work tool steel H13', family: 'steel' },
  { value: 'p20', label: 'Plastic mould tool steel', family: 'steel' },
  { value: 'en-steels', label: 'Engineering steels EN8/9/19/24', family: 'steel' },
  { value: 'mild-steel', label: 'Mild steel', family: 'steel' },
  { value: 'structural-steel', label: 'Structural steel', family: 'steel' },
  { value: 'wear-plate', label: 'Wear resistance steel', family: 'steel' },
  { value: 'stainless', label: 'Stainless steel', family: 'stainless' },
]

/** g/cm³, verified against the original calculator's square and flat factors. */
export const DENSITY: Record<MetalFamily, number> = {
  steel: 7.86,
  stainless: 8.04,
  aluminium: 2.712,
  brass: 8.48,
  bronze: 8.82,
  copper: 8.89,
}

const lengthField: DimensionField = {
  key: 'length',
  label: 'Length',
  units: ['mm', 'in', 'ft', 'm'],
  defaultUnit: 'm',
}

export const SHAPES: ShapeOption[] = [
  {
    value: 'round',
    label: 'Round',
    fields: [
      { key: 'diameter', label: 'Diameter', units: ['mm', 'in', 'ft'], defaultUnit: 'mm' },
      lengthField,
    ],
  },
  {
    value: 'square',
    label: 'Square',
    fields: [
      { key: 'diameter', label: 'Across flats / side', units: ['mm', 'in', 'ft'], defaultUnit: 'mm' },
      lengthField,
    ],
  },
  {
    value: 'flat',
    label: 'Flat',
    fields: [
      { key: 'width', label: 'Width', units: ['mm', 'in', 'ft'], defaultUnit: 'mm' },
      { key: 'thickness', label: 'Thickness', units: ['mm', 'in'], defaultUnit: 'mm' },
      lengthField,
    ],
  },
  {
    value: 'hollow',
    label: 'Hollow / round tubing',
    fields: [
      { key: 'outerDiameter', label: 'Outer diameter', units: ['mm', 'in'], defaultUnit: 'mm' },
      { key: 'innerDiameter', label: 'Inner diameter', units: ['mm', 'in'], defaultUnit: 'mm' },
      lengthField,
    ],
  },
  {
    value: 'hexagon',
    label: 'Hexagon',
    fields: [
      { key: 'acrossFlats', label: 'Width across flats', units: ['mm', 'in'], defaultUnit: 'mm' },
      lengthField,
    ],
  },
]

const TO_MM: Record<Unit, number> = { mm: 1, in: 25.4, ft: 304.8, m: 1000 }

export type DimensionValue = { value: number; unit: Unit }
export type CalculationInput = {
  metal: MetalOption
  shape: Shape
  dimensions: Partial<Record<DimensionField['key'], DimensionValue>>
  pieces: number
}

export type CalculationResult = {
  unitWeightKg: number
  totalWeightKg: number
  areaMm2: number
  density: number
  pieces: number
}

export function toMillimetres(value: number, unit: Unit) {
  return value * TO_MM[unit]
}

function positive(input: DimensionValue | undefined, label: string) {
  if (!input || !Number.isFinite(input.value) || input.value <= 0) {
    throw new Error(`${label} must be greater than zero.`)
  }
  if (!TO_MM[input.unit]) throw new Error(`Unsupported unit: ${input.unit}`)
  return toMillimetres(input.value, input.unit)
}

export function calculateWeight(input: CalculationInput): CalculationResult {
  if (!Number.isFinite(input.pieces) || input.pieces < 1 || !Number.isInteger(input.pieces)) {
    throw new Error('Number of pieces must be a whole number of at least 1.')
  }

  const density = DENSITY[input.metal.family]
  const d = input.dimensions
  let areaMm2: number

  switch (input.shape) {
    case 'round': {
      const diameter = positive(d.diameter, 'Diameter')
      areaMm2 = (Math.PI * diameter * diameter) / 4
      break
    }
    case 'square': {
      const side = positive(d.diameter, 'Side')
      areaMm2 = side * side
      break
    }
    case 'flat': {
      const width = positive(d.width, 'Width')
      const thickness = positive(d.thickness, 'Thickness')
      areaMm2 = width * thickness
      break
    }
    case 'hollow': {
      const outer = positive(d.outerDiameter, 'Outer diameter')
      const inner = positive(d.innerDiameter, 'Inner diameter')
      if (inner >= outer) throw new Error('Inner diameter must be smaller than outer diameter.')
      areaMm2 = (Math.PI * (outer * outer - inner * inner)) / 4
      break
    }
    case 'hexagon': {
      const acrossFlats = positive(d.acrossFlats, 'Width across flats')
      // A regular hexagon's area from across-flats A is (√3/2)·A².
      // (3√3/2)·A² is the side-length formula and overstates by 3×.
      areaMm2 = (Math.sqrt(3) / 2) * acrossFlats * acrossFlats
      break
    }
    default:
      throw new Error('Unsupported shape.')
  }

  const length = positive(d.length, 'Length')
  // area(mm²) × length(mm) × density(g/cm³) / 1,000,000 = kilograms
  const unitWeightKg = (areaMm2 * length * density) / 1_000_000
  const totalWeightKg = unitWeightKg * input.pieces

  if (!Number.isFinite(unitWeightKg) || !Number.isFinite(totalWeightKg)) {
    throw new Error('The dimensions produce an invalid result. Check the entered values.')
  }

  return { unitWeightKg, totalWeightKg, areaMm2, density, pieces: input.pieces }
}

export const getMetal = (value: string) => METALS.find((metal) => metal.value === value)
export const getShape = (value: string) => SHAPES.find((shape) => shape.value === value)
