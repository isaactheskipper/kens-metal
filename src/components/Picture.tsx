type PictureProps = {
  name: string
  alt: string
  widths?: number[]
  sizes?: string
  className?: string
  priority?: boolean
  width?: number
  height?: number
}

const defaultWidths = [520, 800, 1200]

export function Picture({
  name,
  alt,
  widths = defaultWidths,
  sizes = '(max-width: 700px) 100vw, 50vw',
  className,
  priority = false,
  width = 1200,
  height = 900,
}: PictureProps) {
  const largest = widths[widths.length - 1]
  return (
    <img
      className={className}
      src={`${import.meta.env.BASE_URL}images/${name}-${largest}.webp`}
      srcSet={widths.map((w) => `${import.meta.env.BASE_URL}images/${name}-${w}.webp ${w}w`).join(', ')}
      sizes={sizes}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? 'eager' : 'lazy'}
      decoding={priority ? 'sync' : 'async'}
      fetchPriority={priority ? 'high' : 'auto'}
    />
  )
}
