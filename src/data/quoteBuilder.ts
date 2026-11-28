/** Enquiry categories mapped to the five services already documented on the website. */
export type ProjectType = {
  id: string
  label: string
  description: string
  image: string
  widths?: number[]
  specFields: string[]
}

export const PROJECT_TYPES: ProjectType[] = [
  {
    id: 'cutting',
    label: 'Cutting & profiling',
    description: 'Water jet, laser, plasma, oxy-gas, bandsaw, shearing and bending.',
    image: 'cutting',
    specFields: ['quantity', 'width', 'height', 'thickness', 'material', 'finish', 'details'],
  },
  {
    id: 'casting',
    label: 'Casting',
    description: 'Continuous, sand, pressure die, gravity and investment casting.',
    image: 'casting',
    specFields: ['quantity', 'material', 'finish', 'details'],
  },
  {
    id: 'forging',
    label: 'Forging',
    description: 'Shaping metal with localised compressive force.',
    image: 'svc-forging',
    specFields: ['quantity', 'width', 'height', 'material', 'details'],
  },
  {
    id: 'extrusion',
    label: 'Extrusion',
    description: 'Profiles and sections pushed through a die.',
    image: 'svc-extrusion',
    specFields: ['quantity', 'length', 'material', 'finish', 'details'],
  },
  {
    id: 'metal-analysis',
    label: 'Metal analysis',
    description: 'Spectrometer checks on material composition.',
    image: 'svc-metal-analysis',
    specFields: ['quantity', 'material', 'details'],
  },
  {
    id: 'other',
    label: 'Other / custom project',
    description: 'Describe the work and the sales desk will advise on the right process.',
    image: 'workshop',
    widths: [600, 900, 1400],
    specFields: ['quantity', 'width', 'height', 'length', 'material', 'finish', 'details'],
  },
]

export const FINISH_OPTIONS = ['None / bare', 'Painted', 'Powder coated', 'Galvanised', 'Polished', "I don't know yet"]
export const INSTALLATION_OPTIONS = ['Yes', 'No', 'Unsure']
export const TIMELINE_OPTIONS = ['As soon as possible', 'Within 2 weeks', 'Within 1 month', 'Flexible', "I don't know yet"]
export const CONTACT_METHODS = ['Phone call', 'WhatsApp', 'Email']

export const MATERIAL_OPTIONS = [
  'Mild steel',
  'Structural steel',
  'Stainless steel',
  'Engineering steel',
  'Aluminium',
  'Copper / bronze / brass',
  'Cast iron',
  'Tool steel',
  "I don't know yet",
]

export const STEPS = [
  'Project',
  'Specifications',
  'Location',
  'References',
  'Your details',
  'Review',
] as const
