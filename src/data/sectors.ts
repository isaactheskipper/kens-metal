export type Sector = {
  slug: string
  name: string
  image: string
  summary: string
  materials: string[]
  index: number
}

export const sectors: Sector[] = [
  {
    slug: 'mining',
    name: 'Mining & quarrying',
    image: 'mining',
    summary:
      'Abrasion-resistant plate and castings for crushers, conveyors, chutes and heavy plant.',
    materials: ['Wear plate', 'Cast iron', 'Engineering steels'],
    index: 1,
  },
  {
    slug: 'general-engineering',
    name: 'General engineering',
    image: 'machining',
    summary:
      'One specification desk for steels, bronzes, plastics and machined stock.',
    materials: ['Engineering steels', 'Tool steel', 'Copper alloys'],
    index: 2,
  },
  {
    slug: 'construction',
    name: 'Construction & infrastructure',
    image: 'construction',
    summary:
      'Structural steel, mild steel and stainless for frames, fixings and architectural work.',
    materials: ['Mild steel', 'Stainless steel', 'Cast iron'],
    index: 3,
  },
  {
    slug: 'agriculture',
    name: 'Agriculture',
    image: 'agriculture',
    summary:
      'Mild steel, hollow bar and wear plate for implements, handling and processing equipment.',
    materials: ['Mild steel', 'Wear plate', 'Nylon'],
    index: 4,
  },
  {
    slug: 'energy',
    name: 'Energy',
    image: 'turbine',
    summary:
      'Seamless pipe, engineering steels and copper alloys for pressure, power and heat.',
    materials: ['Mild steel', 'Engineering steels', 'Copper alloys'],
    index: 5,
  },
  {
    slug: 'cement-sugar',
    name: 'Cement & sugar',
    image: 'cement',
    summary:
      'Wear-resistant plate and castings for abrasive, high-tonnage operations.',
    materials: ['Wear plate', 'Cast iron', 'Engineering steels'],
    index: 6,
  },
  {
    slug: 'pharma-food',
    name: 'Pharmaceutical & food',
    image: 'pharma',
    summary:
      'Stainless steel and engineering plastics for hygienic, corrosion-resistant equipment.',
    materials: ['Stainless steel', 'Nylon & plastics', 'Aluminium'],
    index: 7,
  },
]
