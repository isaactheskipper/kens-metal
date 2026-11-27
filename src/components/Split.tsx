import { Children, type ReactNode } from 'react'

type SplitProps = {
  children: ReactNode
}

/** Two-column editorial split: first child is media, second child is copy. */
export function Split({ children }: SplitProps) {
  const [media, body] = Children.toArray(children)
  return (
    <div className="split">
      <div className="split-media">{media}</div>
      <div className="split-body">{body}</div>
    </div>
  )
}
