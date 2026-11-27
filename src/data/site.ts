export const site = {
  name: 'Kens Metal Industries',
  legalName: 'Kens Metal Industries Ltd',
  tagline: 'The metal experts',
  description:
    'Kens Metal Industries is a Nairobi-based distributor and transformer of special steels, copper alloys, aluminium and engineering plastics for the East African market.',
  established: '1982',
  iso: 'ISO 9001:2015',
  address: {
    line1: 'Off Enterprise Road',
    line2: 'Industrial Area',
    city: 'Nairobi',
    country: 'Kenya',
    postal: 'P.O. Box 18583 – 00500',
  },
  contacts: {
    salesHotlines: ['+254 20 7903908', '+254 20 7903909', '+254 20 7903918', '+254 20 7903919'],
    salesMobile: ['+254 751 914171', '+254 733 914173'],
    whatsapp: ['+254 751 914171', '+254 733 914173'],
    salesEmail: 'sales.ind@kensmetal.co.ke',
    financeSwitchboard: ['+254 20 7903903', '+254 751 914173'],
    financeMobile: '+254 739 141731',
    financeEmail: 'info@kensmetal.co.ke',
    exports: ['+254 20 651164', '+254 20 651167', '+254 733 914172', '+254 751 914173'],
    exportsMobile: '+254 739 141731',
    exportsEmail: 'info@kensmetal.co.ke',
  },
  social: {
    facebook: 'https://www.facebook.com/KensMetalIndustriesLtd/',
    twitter: 'https://twitter.com/Kensmetal',
  },
  directions: 'https://goo.gl/HcVgkr',
  officialSite: 'https://www.kensmetal.co.ke/',
  conceptNotice:
    'Independent redesign concept. Not affiliated with, commissioned by or authorised by Kens Metal Industries Ltd.',
} as const

export const telHref = (phone: string) => `tel:${phone.replace(/[^+\d]/g, '')}`

export const whatsappHref = (phone: string, message?: string) => {
  const digits = phone.replace(/\D/g, '')
  const base = `https://wa.me/${digits}`
  return message ? `${base}?text=${encodeURIComponent(message)}` : base
}

export const mailtoHref = (email: string, subject?: string, body?: string) => {
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  const query = params.toString()
  return `mailto:${email}${query ? `?${query}` : ''}`
}

export const nav = [
  { label: 'Materials', to: '/products' },
  { label: 'Services', to: '/services' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
] as const
