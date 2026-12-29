import Link from 'next/link'
import { type ReactNode } from 'react'
import { ArrowRight, TerminalSquare } from 'lucide-react'
import SiteNavbar from '@/components/layout/SiteNavbar'
import MissionNav from '@/components/dashboard/mission/MissionNav'
import BackLink from '@/components/ui/BackLink'

type MissionPageFrameProps = {
  eyebrow: string
  title: string
  description: string
  primaryHref?: string
  primaryLabel?: string
  secondaryHref?: string
  secondaryLabel?: string
  children: ReactNode
}

export default function MissionPageFrame({
  eyebrow,
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref,
  secondaryLabel,
  children,
}: MissionPageFrameProps) {
  return (
    <main className="page-shell">
      <SiteNavbar />
      <section className="page-hero">
        <div className="section-shell py-20">
          <BackLink href="/dashboard" label="Back to mission hub" />
          <div className="mt-10 max-w-4xl">
            <p className="eyebrow">
              <TerminalSquare className="h-4 w-4" />
              {eyebrow}
            </p>
            <h1 className="page-title mt-6">{title}</h1>
            <p className="lead-text mt-6 max-w-3xl">{description}</p>
            {(primaryHref || secondaryHref) && (
              <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                {primaryHref && primaryLabel && (
                  <Link href={primaryHref} className="btn-primary">
                    {primaryLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
                {secondaryHref && secondaryLabel && (
                  <Link href={secondaryHref} className="btn-outline">
                    {secondaryLabel}
                  </Link>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
      <MissionNav />
      <div className="section-shell pb-20 pt-8">{children}</div>
    </main>
  )
}
