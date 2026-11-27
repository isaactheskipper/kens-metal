import test from 'node:test'
import assert from 'node:assert/strict'
import {
  calculateWeight,
  DENSITY,
  getMetal,
  type CalculationInput,
} from '../src/utils/weightCalculator.ts'

const base = (overrides: Partial<CalculationInput> = {}): CalculationInput => ({
  metal: getMetal('mild-steel')!,
  shape: 'round',
  dimensions: {
    diameter: { value: 20, unit: 'mm' },
    length: { value: 1, unit: 'm' },
  },
  pieces: 1,
  ...overrides,
})

test('densities match the original calculator factors', () => {
  assert.equal(DENSITY.steel, 7.86)
  assert.equal(DENSITY.stainless, 8.04)
  assert.equal(DENSITY.aluminium, 2.712)
  assert.equal(DENSITY.brass, 8.48)
  assert.equal(DENSITY.bronze, 8.82)
  assert.equal(DENSITY.copper, 8.89)
})

test('round bar: 20 mm diameter, 1 m, steel ≈ 2.467 kg', () => {
  const result = calculateWeight(base())
  assert.ok(Math.abs(result.totalWeightKg - 2.4693) < 0.001, String(result.totalWeightKg))
})

test('square bar: 20 mm side, 1 m, steel = 3.144 kg', () => {
  const result = calculateWeight(base({ shape: 'square' }))
  assert.ok(Math.abs(result.totalWeightKg - 3.144) < 0.001)
})

test('flat bar: 50 x 10 mm, 1 m, steel = 3.93 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'flat',
      dimensions: {
        width: { value: 50, unit: 'mm' },
        thickness: { value: 10, unit: 'mm' },
        length: { value: 1, unit: 'm' },
      },
    }),
  )
  assert.ok(Math.abs(result.totalWeightKg - 3.93) < 0.001)
})

test('hollow tube: OD 50 mm, ID 40 mm, 1 m, steel ≈ 5.556 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'hollow',
      dimensions: {
        outerDiameter: { value: 50, unit: 'mm' },
        innerDiameter: { value: 40, unit: 'mm' },
        length: { value: 1, unit: 'm' },
      },
    }),
  )
  assert.ok(Math.abs(result.totalWeightKg - 5.556) < 0.002)
})

test('hexagon: 20 mm across flats, 1 m, steel ≈ 8.17 kg', () => {
  const result = calculateWeight(
    base({
      shape: 'hexagon',
      dimensions: {
        acrossFlats: { value: 20, unit: 'mm' },
        length: { value: 1, unit: 'm' },
      },
    }),
  )
  assert.ok(Math.abs(result.totalWeightKg - 8.170) < 0.01)
})

test('unit conversion: 1 inch diameter, 12 inch length equals 25.4 mm x 304.8 mm', () => {
  const result = calculateWeight(
    base({
      dimensions: {
        diameter: { value: 1, unit: 'in' },
        length: { value: 12, unit: 'in' },
      },
    }),
  )
  assert.ok(Math.abs(result.totalWeightKg - 1.215) < 0.002)
})

test('quantity multiplies unit weight', () => {
  const one = calculateWeight(base())
  const five = calculateWeight(base({ pieces: 5 }))
  assert.ok(Math.abs(five.totalWeightKg - one.unitWeightKg * 5) < 1e-9)
  assert.equal(five.unitWeightKg, one.unitWeightKg)
})

test('rejects zero, negative, empty, NaN and invalid hollow dimensions', () => {
  assert.throws(() => calculateWeight(base({ pieces: 0 })), /whole number/)
  assert.throws(() => calculateWeight(base({ pieces: 1.5 })), /whole number/)
  assert.throws(() => calculateWeight(base({ dimensions: { length: { value: -1, unit: 'm' } } })), /greater than zero/)
  assert.throws(() => calculateWeight(base({ dimensions: {} })), /greater than zero/)
  assert.throws(
    () => calculateWeight(base({ dimensions: { diameter: { value: NaN, unit: 'mm' }, length: { value: 1, unit: 'm' } } })),
    /greater than zero/,
  )
  assert.throws(
    () => calculateWeight(base({
      shape: 'hollow',
      dimensions: {
        outerDiameter: { value: 40, unit: 'mm' },
        innerDiameter: { value: 50, unit: 'mm' },
        length: { value: 1, unit: 'm' },
      },
    })),
    /smaller than outer/,
  )
})
