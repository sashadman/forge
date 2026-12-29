import Link from 'next/link'
import { ArrowRight, CheckCircle2, Home, Sparkles } from 'lucide-react'

type MissionNextStepProps = {
  eyebrow?: string
  title: string
  description: string
  primaryHref: string
  primaryLabel: string
  secondaryHref?: string
  secondaryLabel?: string
}

export default function MissionNextStep({
  eyebrow = 'Next mission',
  title,
  description,
  primaryHref,
  primaryLabel,
  secondaryHref = '/dashboard',
  secondaryLabel = 'Return to mission hub',
}: MissionNextStepProps) {
  return (
    <section className="relative overflow-hidden rounded-[2rem] feature-panel p-8">

      <div className="relative grid gap-6 lg:grid-cols-[auto_1fr_auto] lg:items-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-ara-primary ring-1 ring-ara-border">
          <CheckCircle2 className="h-8 w-8" />
        </div>

        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase tracking-[0.3em] text-ara-primary">
            <Sparkles className="h-4 w-4" />
            {eyebrow}
          </div>

          <h2 className="mt-3 text-3xl font-black tracking-tight">{title}</h2>

          <p className="mt-3 max-w-3xl leading-7 text-ara-secondary">
            {description}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <Link href={primaryHref} className="btn-primary whitespace-nowrap">
            {primaryLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>

          <Link
            href={secondaryHref}
            className="btn-outline"
          >
            <Home className="h-4 w-4" />
            {secondaryLabel}
          </Link>
        </div>
      </div>
    </section>
  )
}