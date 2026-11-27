export type ServiceImage = {
  name: string
  alt: string
}

export type Subservice = {
  slug: string
  title: string
  /** Verified process description from kensmetal.co.ke */
  description: string
  image: ServiceImage
}

export type Service = {
  slug: string
  index: string
  /** Official category name used on kensmetal.co.ke */
  label: string
  title: string
  summary: string
  description: string
  capabilities: string[]
  image?: ServiceImage
  subsections?: Subservice[]
}

export const services: Service[] = [
  {
    slug: 'cutting',
    index: '01',
    label: 'Cutting Facilities',
    title: 'Cutting & profiling',
    summary: 'CNC cutting, sawing, shearing and bending to your drawing.',
    description:
      'Seven cutting methods under one roof, from water jet and laser to wire-cut EDM, plasma, oxy-gas, bandsaw, and shearing and bending. Each process is selected for the material, thickness and edge quality the job requires.',
    capabilities: [
      'Water Jet CNC',
      'Laser CNC',
      'Wire-Cut EDM CNC',
      'Plasma CNC',
      'Oxy-gas Cut CNC',
      'Horizontal and Vertical Bandsaw',
      'Shearing and Bending',
    ],
    image: { name: 'cutting', alt: 'CNC cutting and profiling of steel plate' },
    subsections: [
      {
        slug: 'water-jet-cnc',
        title: 'Water Jet CNC',
        description:
          'Water Jet Cutter CNC is an industrial tool capable of cutting a wide variety of materials using a very high-pressure jet of water, or a mixture of water and an abrasive substance. An important benefit of the water jet is the ability to cut material without interfering with its inherent structure, as there is no heat-affected zone (HAZ). Minimizing the effects of heat allows metals to be cut without harming or changing intrinsic properties. Sharp corners, bevels, pierce holes, and shapes with minimal inner radii are all possible.',
        image: { name: 'svc-water-jet-cnc', alt: 'Water jet CNC cutting head working on a metal plate' },
      },
      {
        slug: 'laser-cnc',
        title: 'Laser CNC',
        description:
          'Laser CNC is a technology that uses a laser to cut materials, and is typically used for industrial manufacturing applications. It works by directing the output of a high-power laser most commonly through optics. The focused laser beam is directed at the material, which then either melts, burns, vaporizes away, or is blown away by a jet of gas, leaving an edge with a high-quality surface finish. Industrial laser cutters are used to cut flat-sheet material as well as structural and piping materials.',
        image: { name: 'svc-laser-cnc', alt: 'Laser CNC cutting head cutting a sheet of metal' },
      },
      {
        slug: 'wire-cut-edm-cnc',
        title: 'Wire-Cut EDM CNC',
        description:
          'Also known as wire-cut Electric Discharge Machine (EDM), this process is used for making tools and dies from hardened steel. The tool electrode is a thin single-strand metal wire, usually brass, fed through the workpiece submerged in a tank of dielectric fluid, typically deionized water. It is typically used to cut plates as thick as 300 mm and to make punches, tools and dies from hard metals that are difficult to machine with other methods.',
        image: { name: 'svc-wire-cut-edm-cnc', alt: 'Wire-cut EDM machine processing hardened tool steel' },
      },
      {
        slug: 'plasma-cnc',
        title: 'Plasma CNC',
        description:
          'Plasma CNC cuts through electrically conductive materials by means of an accelerated jet of hot plasma. The process creates an electrical channel of superheated, electrically ionised gas from the cutter, through the workpiece, forming a completed circuit back to the cutter via a grounding clamp. A compressed gas is blown through a focused nozzle at high speed toward the workpiece. Typical materials cut include steel, stainless steel, aluminium, brass and copper, and the process is effective on thin and thick material alike.',
        image: { name: 'svc-plasma-cnc', alt: 'Plasma CNC cutting a metal plate' },
      },
      {
        slug: 'oxy-gas-cut-cnc',
        title: 'Oxy-gas Cut CNC',
        description:
          'Oxy-gas Cut CNC is a combustion process using an oxygen and fuel gas flame. The heating flame brings the material up to its ignition temperature, then a jet of oxygen at least 99.5% pure is blown onto the heated spot. The oxygen jet oxidizes the metal, and as the torch is moved a narrow cutting kerf is created and the slag removed. The quality of the cut depends on the surface condition of the material, cut velocity and thickness.',
        image: { name: 'svc-oxy-gas-cut-cnc', alt: 'Oxy-gas flame cutting of steel plate' },
      },
      {
        slug: 'bandsaw',
        title: 'Horizontal and Vertical Bandsaw',
        description:
          'Horizontal and Vertical Bandsaw is a saw with a long, sharp blade consisting of a continuous band of toothed metal stretched between two or more wheels to cut material.',
        image: { name: 'svc-bandsaw', alt: 'Industrial bandsaw cutting a section of metal stock' },
      },
      {
        slug: 'shearing-bending',
        title: 'Shearing and Bending',
        description:
          'Shearing is defined as the mechanical cutting of large sheets of metal into smaller pieces of predetermined sizes. A shearing operation that completes an entire perimeter is known as blanking, with the resulting workpiece being called a blank. Bending is defined as the creation of three dimensional shapes out of two-dimensional stock. There is virtually an unlimited variety of shapes that can be produced in both sheet metal and plate thicknesses by bending.',
        image: { name: 'svc-shearing-bending', alt: 'Shearing and bending of sheet metal and plate' },
      },
    ],
  },
  {
    slug: 'casting',
    index: '02',
    label: 'Casting Facilities',
    title: 'Casting',
    summary: 'Continuous, sand, pressure die, gravity and investment casting.',
    description:
      'Casting capability that reaches back to the company’s founding as a foundry in 1982. Continuous casting solidifies molten metal into a semi-finished section for downstream rolling; sand, pressure die, gravity and investment casting cover a range of shapes, volumes and tolerances.',
    capabilities: [
      'Continuous Casting',
      'Sand Casting',
      'Pressure Die Casting',
      'Gravity Casting',
      'Investment Casting',
    ],
    image: { name: 'casting', alt: 'Foundry casting operation at Kens Metal Industries' },
    subsections: [
      {
        slug: 'continuous-casting',
        title: 'Continuous Casting',
        description:
          'Continuous Casting is the process whereby molten metal is solidified into a "semifinished" slab for subsequent rolling in the finishing mills. It allows lower-cost production of metal sections with better quality, due to the inherently lower costs of continuous, standardised production, as well as providing increased control over the process through automation. This process is used most frequently to cast steel in terms of tonnage cast. Aluminium and copper are also continuously cast.',
        image: { name: 'svc-continuous-casting', alt: 'Continuous casting machine producing glowing metal billets' },
      },
      {
        slug: 'sand-casting',
        title: 'Sand Casting',
        description:
          'Sand Casting is a metal casting process characterized by using sand as the mold material. The mixture is moistened, typically with water, but sometimes with other substances, to develop the strength and plasticity of the clay and to make the aggregate suitable for molding.',
        image: { name: 'svc-sand-casting', alt: 'Sand casting molds being prepared in a foundry' },
      },
      {
        slug: 'pressure-die-casting',
        title: 'Pressure Die Casting',
        description:
          'This process consists of injecting under high pressure a molten metal alloy into a steel mold, or tool. The metal solidifies rapidly, from milliseconds to a few seconds, to form a net shaped component, which is then automatically extracted.',
        image: { name: 'svc-pressure-die-casting', alt: 'Pressure die casting machine and finished component' },
      },
      {
        slug: 'gravity-casting',
        title: 'Gravity Casting',
        description:
          'Gravity Casting is a competitive casting method when production quantity is relatively small or when heat treatment is needed to improve the mechanical properties. This casting method gives better tolerances and surface finish than sand casting. Molten aluminium is poured into a metallic tool. It is a repeatable casting process used for non-ferrous alloy parts, typically aluminium, zinc and copper base alloys.',
        image: { name: 'svc-gravity-casting', alt: 'Molten aluminium being poured into a gravity casting tool' },
      },
      {
        slug: 'investment-casting',
        title: 'Investment Casting',
        description:
          'Investment Casting is an industrial process based on lost-wax casting, one of the oldest known metal-forming techniques. In its earliest forms beeswax was used to form the patterns necessary for the casting process. Today, more advanced waxes, refractory materials and specialist alloys are typically used for making patterns. Investment casting is valued for its ability to produce components with accuracy, repeatability, versatility and integrity in a variety of metals and high-performance alloys.',
        image: { name: 'svc-investment-casting', alt: 'Investment casting wax patterns and finished metal components' },
      },
    ],
  },
  {
    slug: 'forging',
    index: '03',
    label: 'Forging',
    title: 'Forging',
    summary: 'Shaping metal with localised compressive force.',
    description:
      'Forging is a manufacturing process involving the shaping of metal using localized compressive forces. The blows are delivered with a hammer, often a power hammer, or a die.',
    capabilities: ['Hammer forging', 'Die forging', 'Component shaping'],
    image: { name: 'svc-forging', alt: 'Forging hammer shaping a metal component' },
  },
  {
    slug: 'extrusion',
    index: '04',
    label: 'Extrusion',
    title: 'Extrusion',
    summary: 'Complex cross-sections with an excellent surface finish.',
    description:
      'Extrusion is a process used to create objects of a fixed cross-sectional profile. A material is pushed through a die of the desired cross-section. The two main advantages over other manufacturing processes are its ability to create very complex cross-sections, and to work materials that are brittle, because the material only encounters compressive and shear stresses. It also forms parts with an excellent surface finish.',
    capabilities: ['Solid profiles', 'Hollow profiles', 'Custom cross-sections'],
    image: { name: 'svc-extrusion', alt: 'Industrial metal extrusion press in a factory' },
  },
  {
    slug: 'metal-analysis',
    index: '05',
    label: 'Metal Analysis through Spectrometers',
    title: 'Metal analysis',
    summary: 'Spectrometer checks on material composition.',
    description:
      'An optical instrument for measuring the absorption of light by chemical substances. It typically plots a graph of absorption versus wavelength or frequency, and the patterns produced are used to identify the substances present and their internal structure.',
    capabilities: ['Composition verification', 'Grade identification', 'Spectrometer analysis'],
    image: { name: 'svc-metal-analysis', alt: 'Spectrometer used for metal composition analysis' },
  },
]

export const getService = (slug: string) => services.find((service) => service.slug === slug)

/** Resolve either a parent service slug or a subsection slug from /services/:slug */
export function findServiceEntry(slug: string) {
  for (const service of services) {
    if (service.slug === slug) return { service, subservice: undefined }
    const subservice = service.subsections?.find((item) => item.slug === slug)
    if (subservice) return { service, subservice }
  }
  return undefined
}

/** All selectable subservice labels for the service enquiry form. */
export function subservicesFor(slug: string): Subservice[] {
  return getService(slug)?.subsections ?? []
}
