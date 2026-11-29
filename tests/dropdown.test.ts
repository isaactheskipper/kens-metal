import test from 'node:test'
import assert from 'node:assert/strict'
import { filterOptions } from '../src/utils/dropdown.ts'

const options = ['Nairobi', 'Kisumu', 'Mombasa', 'Nakuru']

test('dropdown options are filtered case-insensitively', () => {
  assert.deepEqual(filterOptions(options, ''), options)
  assert.deepEqual(filterOptions(options, 'nai'), ['Nairobi'])
  assert.deepEqual(filterOptions(options, '  KIS  '), ['Kisumu'])
  assert.deepEqual(filterOptions(options, 'zzz'), [])
})
