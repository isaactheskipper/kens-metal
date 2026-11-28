import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateWeight,
  DENSITY,
  getMetal,
  type CalculationInput,
  type DimensionValue,
} from '../src/utils/weightCalculator.ts'

const mm = (value: number): DimensionValue => ({ value, unit: 'mm' })
const inch = (value: number): DimensionValue => ({ value, unit: 'in' })
const ft = (value: number): DimensionValue => ({ value, unit: 'ft' })
const metre = (value: number): DimensionValue => ({ value, unit: 'm' })

const base = (overrides: Partial<CalculationInput> = {}): CalculationInput => ({
  metal: getMetal('mild-steel')!,
  shape: 'round',
  dimensions: { diameter: mm(20), length: metre(1) },
  pieces: 1,
  ...overrides,
})

const close = (actual: number, expected: number, tolerance = 1e-6) => {
  assert.ok(
    Math.abs(actual - expected) <= tolerance,
    `expected ${expected}, got ${actual}`,
  )
}

test('densities match the original calculator factors', () => {
  assert.deepEqual(DENSITY, {
    steel: 7.86,
    stainless: 8.04,
    aluminium: 2.712,
    brass: 8.48,
    bronze: 8.82,
    copper: 8.89,
  })
})

test('round bar: 20 mm diameter, 1 m, steel = 2.469292 kg', () => {
  close(calculateWeight(base()).totalWeightKg, 2.469291825721578)
})

test('square bar: 20 mm side, 1 m, steel = 3.144 kg', () => {
  close(calculateWeight(base({ shape: 'square' })).totalWeightKg, 3.144)
})

test('flat bar: 50 x 10 mm, 1 m, steel = 3.93 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'flat',
      dimensions: { width: mm(50), thickness: mm(10), length: metre(1) },
    }),
  )
  close(result.totalWeightKg, 3.93)
})

test('hollow tube: OD 50 mm, ID 40 mm, 1 m, steel = 5.555907 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'hollow',
      dimensions: { outerDiameter: mm(50), innerDiameter: mm(40), length: metre(1) },
    }),
  )
  close(result.totalWeightKg, 5.555906607873549)
})

test('hexagon: 20 mm across flats, 1 m, steel = 2.722784 kg (not 8.17)', () => {
  const result = calculateWeight(
    base({
      shape: 'hexagon',
      dimensions: { acrossFlats: mm(20), length: metre(1) },
    }),
  )
  // (√3/2)·A² cross-sectional area; the side-length formula (3√3/2)·A² is 3× larger.
  close(result.totalWeightKg, 2.7227838694982753)
  close(result.areaMm2, (Math.sqrt(3) / 2) * 400)
})

test('hexagon in inches: 1 in across flats, 12 in long, steel = 1.338553 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'hexagon',
      dimensions: { acrossFlats: inch(1), length: inch(12) },
    }),
  )
  close(result.totalWeightKg, 1.3385530058290764)
})

test('hexagon with different densities: aluminium and copper', () => {
  const dimensions = { acrossFlats: mm(20), length: metre(1) }
  const aluminium = calculateWeight(
    base({ metal: getMetal('aluminium-6063')!, shape: 'hexagon', dimensions }),
  )
  const copper = calculateWeight(
    base({ metal: getMetal('copper')!, shape: 'hexagon', dimensions }),
  )
  close(aluminium.totalWeightKg, 0.9394643580253591)
  close(copper.totalWeightKg, 3.079586335857464)
  close(copper.totalWeightKg / aluminium.totalWeightKg, DENSITY.copper / DENSITY.aluminium)
})

test('unit conversions: inch diameter, metre length, feet length', () => {
  const inchDiameterMetre = calculateWeight(
    base({ dimensions: { diameter: inch(1), length: metre(1) } }),
  )
  close(inchDiameterMetre.totalWeightKg, 3.982720785706332)

  const feetLength = calculateWeight(
    base({ dimensions: { diameter: mm(20), length: ft(1) } }),
  )
  close(feetLength.totalWeightKg, 0.7526401484799369)
})

test('other shapes with mixed units', () => {
  const square = calculateWeight(
    base({ shape: 'square', dimensions: { diameter: inch(1), length: ft(1) } }),
  )
  close(square.totalWeightKg, 1.54562787648)

  const flat = calculateWeight(
    base({
      shape: 'flat',
      dimensions: { width: inch(2), thickness: inch(0.25), length: metre(1) },
    }),
  )
  close(flat.totalWeightKg, 2.5354788)

  const hollow = calculateWeight(
    base({
      shape: 'hollow',
      dimensions: { outerDiameter: inch(2), innerDiameter: inch(1.5), length: ft(1) },
    }),
  )
  close(hollow.totalWeightKg, 2.124383267095757)
})

test('quantity multiplies unit weight without changing it', () => {
  const one = calculateWeight(base())
  const five = calculateWeight(base({ pieces: 5 }))
  close(five.totalWeightKg, one.unitWeightKg * 5)
  close(five.unitWeightKg, one.unitWeightKg)
})

test('boundary cases remain finite', () => {
  const tiny = calculateWeight(
    base({ dimensions: { diameter: mm(0.01), length: mm(1) } }),
  )
  assert.ok(Number.isFinite(tiny.totalWeightKg))
  close(tiny.totalWeightKg, 6.173229564303944e-10)

  const large = calculateWeight(
    base({ dimensions: { diameter: mm(1000), length: metre(1000) } }),
  )
  assert.ok(Number.isFinite(large.totalWeightKg))
  close(large.totalWeightKg, 6173229.564303943)
})

test('rejects zero, negative, empty, NaN, Infinity and invalid quantities', () => {
  assert.throws(() => calculateWeight(base({ pieces: 0 })), /whole number/)
  assert.throws(() => calculateWeight(base({ pieces: 1.5 })), /whole number/)
  assert.throws(() => calculateWeight(base({ pieces: NaN })), /whole number/)
  assert.throws(
    () => calculateWeight(base({ dimensions: { length: mm(-1) } })),
    /greater than zero/,
  )
  assert.throws(
    () => calculateWeight(base({ dimensions: { diameter: mm(0), length: metre(1) } })),
    /greater than zero/,
  )
  assert.throws(() => calculateWeight(base({ dimensions: {} })), /greater than zero/)
  assert.throws(
    () => calculateWeight(base({ dimensions: { diameter: mm(NaN), length: metre(1) } })),
    /greater than zero/,
  )
  assert.throws(
    () => calculateWeight(base({ dimensions: { diameter: mm(Infinity), length: metre(1) } })),
    /greater than zero/,
  )
  assert.throws(
    () => calculateWeight(base({
      shape: 'hollow',
      dimensions: { outerDiameter: mm(40), innerDiameter: mm(50), length: metre(1) },
    })),
    /smaller than outer/,
  )
  assert.throws(
    () => calculateWeight(base({
      shape: 'hollow',
      dimensions: { outerDiameter: mm(50), innerDiameter: mm(50), length: metre(1) },
    })),
    /smaller than outer/,
  )
})
