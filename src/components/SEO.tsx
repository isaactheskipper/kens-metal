import { useEffect } from 'react'

type SEOProps = {
  title: string
  description: string
  path?: string
  image?: string
  noIndex?: boolean
}

const SITE_URL = `${window.location.origin}${import.meta.env.BASE_URL.replace(/\/$/, '')}`

function setMeta(selector: string, attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(selector)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

export function SEO({ title, description, path = '/', image = '/images/hero-1400.webp', noIndex = false }: SEOProps) {
  useEffect(() => {
    const fullTitle = title.includes('Kens Metal') ? title : `${title} — Kens Metal Industries`
    document.title = fullTitle

    setMeta('meta[name="description"]', 'name', 'description', description)
    setMeta('meta[property="og:title"]', 'property', 'og:title', fullTitle)
    setMeta('meta[property="og:description"]', 'property', 'og:description', description)
    setMeta('meta[property="og:url"]', 'property', 'og:url', `${SITE_URL}${path}`)
    setMeta('meta[property="og:image"]', 'property', 'og:image', `${SITE_URL}${image}`)
    setMeta('meta[name="twitter:title"]', 'name', 'twitter:title', fullTitle)
    setMeta('meta[name="twitter:description"]', 'name', 'twitter:description', description)
    setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', `${SITE_URL}${image}`)
    setMeta('meta[name="robots"]', 'name', 'robots', noIndex ? 'noindex, nofollow' : 'index, follow')

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (noIndex) {
      canonical?.remove()
      return
    }
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = `${SITE_URL}${path}`
  }, [title, description, path, image, noIndex])

  return null
}
