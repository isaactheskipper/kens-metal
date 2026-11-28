import type { ProductCategory } from '../data/products'

/** Additional verified names used by the catalogue for each family. */
const ALIASES: Record<string, string[]> = {
  'stainless-steel': ['stainless steel', 'stainless'],
  'engineering-steels': ['engineering steel', 'engineering steels', 'en8', 'en9', 'en19', 'en24'],
  'wear-plate': ['wear plate', 'wear resistance', 'wear resistance plates', 'overlay plates'],
  'mild-steel': ['mild steel', 'low carbon steel', 'a36'],
  'cast-iron': ['cast iron', 'grey cast iron', 'ductile cast iron'],
  'tool-steel': ['tool steel', 'cold work tool steel', 'hot work tool steel', 'plastic mould tool steel'],
  aluminium: ['aluminium', 'aluminum'],
  nylon: ['nylon', 'engineering plastics', 'pa6', 'pom', 'ptfe'],
  'copper-base-alloys': ['copper alloy', 'copper base alloys', 'bronze', 'brass'],
}

type SearchEntry = {
  product: ProductCategory
  primary: string
  secondary: string
}

function buildIndex(products: ProductCategory[]): SearchEntry[] {
  const entries: SearchEntry[] = []
  for (const product of products) {
    const grades = product.grades.flatMap((grade) => [
      grade.name,
      grade.standard ?? '',
      ...(grade.applications ?? []),
      ...(grade.forms ?? []),
    ])
    entries.push({
      product,
      primary: [
        product.name,
        product.shortName,
        product.slug,
        ...(ALIASES[product.slug] ?? []),
        ...product.grades.flatMap((grade) => [grade.name, grade.standard ?? '']),
      ]
        .join(' ')
        .toLowerCase(),
      secondary: [product.intro, ...product.applications, ...grades].join(' ').toLowerCase(),
    })
  }
  return entries
}

/**
 * Filter material families by family name, alias, grade, standard or application.
 * Multi-word queries must match the family/grade names, not unrelated prose
 * scattered across grade descriptions.
 */
export function filterProducts(products: ProductCategory[], rawQuery: string) {
  const query = rawQuery.trim().replace(/\s+/g, ' ').toLowerCase()
  if (!query) return products

  const entries = buildIndex(products)
  const tokens = query.split(' ')
  const scored: { product: ProductCategory; score: number }[] = []

  for (const entry of entries) {
    const phraseInPrimary = entry.primary.includes(query)
    const allTokensInPrimary = tokens.every((token) => entry.primary.includes(token))

    if (phraseInPrimary || allTokensInPrimary) {
      scored.push({ product: entry.product, score: phraseInPrimary ? 3 : 2 })
      continue
    }

    // Single-word queries may also match descriptions and applications.
    if (tokens.length === 1 && entry.secondary.includes(query)) {
      scored.push({ product: entry.product, score: 1 })
    }
  }

  return scored.sort((a, b) => b.score - a.score).map((item) => item.product)
}
