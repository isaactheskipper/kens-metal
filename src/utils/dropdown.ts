export function filterOptions(options: string[], query: string) {
  const term = query.trim().toLowerCase()
  if (!term) return options
  return options.filter((option) => option.toLowerCase().includes(term))
}
