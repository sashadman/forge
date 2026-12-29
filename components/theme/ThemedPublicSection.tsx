import type { ReactNode } from 'react'

type ThemedPublicSectionProps = {
  children: ReactNode
  className?: string
}

export default function ThemedPublicSection({
  children,
  className = '',
}: ThemedPublicSectionProps) {
  return <section className={`section-body ${className}`}>{children}</section>
}
