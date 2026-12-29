import type { ReactNode } from 'react'

type ThemedPublicPageProps = {
  children: ReactNode
}

export default function ThemedPublicPage({ children }: ThemedPublicPageProps) {
  return <main className="page-shell">{children}</main>
}
