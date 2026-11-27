import type { ProductCategory } from '../data/products'

/** Filter material families by family name, slug, grade, standard or application. */
export function filterProducts(products: ProductCategory[], rawQuery: string) {
  const query = rawQuery.trim().toLowerCase()
  if (!query) return products

  return products.filter((product) => {
    const haystack = [
      product.name,
      product.shortName,
      product.slug,
      product.intro,
      ...product.applications,
      ...product.grades.flatMap((grade) => [
        grade.name,
        grade.standard ?? '',
        grade.summary,
        ...(grade.applications ?? []),
        ...(grade.forms ?? []),
      ]),
    ]
      .join(' ')
      .toLowerCase()

    return query.split(/\s+/).every((part) => haystack.includes(part))
  })
}
