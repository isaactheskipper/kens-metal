import test from 'node:test'
import assert from 'node:assert/strict'
import { products } from '../src/data/products.ts'
import { filterProducts } from '../src/utils/catalog.ts'

const names = (query: string) => filterProducts(products, query).map((product) => product.name)

test('multi-word material family names return the matching family only', () => {
  assert.deepEqual(names('Stainless Steel'), ['Stainless Steel'])
  assert.deepEqual(names('Mild Steel'), ['Mild Steel'])
  assert.deepEqual(names('Engineering Steel'), ['Engineering Steels'])
  assert.deepEqual(names('Tool Steel'), ['Tool Steel'])
  assert.deepEqual(names('Cast Iron'), ['Cast Iron'])
})

test('multi-word grade and process terms return relevant families', () => {
  assert.deepEqual(names('Wear Resistance'), ['Wear Plate'])
  assert.deepEqual(names('Aluminium Bronze'), ['Copper Base Alloys'])
  assert.deepEqual(names('Stainless 304'), ['Stainless Steel'])
  assert.deepEqual(names('EN8 Steel'), ['Engineering Steels'])
  assert.deepEqual(names('Copper Alloy'), ['Copper Base Alloys'])
})

test('search handles case, whitespace and single tokens', () => {
  assert.deepEqual(names('  stainless  '), ['Stainless Steel'])
  assert.deepEqual(names('STAINLESS'), ['Stainless Steel'])
  assert.deepEqual(names('316'), ['Stainless Steel'])
  assert.deepEqual(names('EN24'), ['Engineering Steels'])
  assert.deepEqual(names('PA6'), ['Nylon & Engineering Plastics'])
  assert.deepEqual(names('H13'), ['Tool Steel'])
})

test('invalid queries return no results and empty query returns all families', () => {
  assert.deepEqual(names('zzzz'), [])
  assert.equal(filterProducts(products, '   ').length, 9)
})
