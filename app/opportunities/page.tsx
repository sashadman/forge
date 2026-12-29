import type { Metadata } from 'next'
import Link from 'next/link'
import { GraduationCap } from 'lucide-react'
import SiteNavbar from '@/components/layout/SiteNavbar'
import OpportunitiesExplorer from '@/components/opportunities/OpportunitiesExplorer'
import { getPublicListings } from '@/lib/opportunities/public-listings'
import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@/config/site'
import ThemedPublicPage from '@/components/theme/ThemedPublicPage'
import ThemedPublicSection from '@/components/theme/ThemedPublicSection'

export const metadata: Metadata = {
  title: `Jobs & Apprenticeships — ${siteConfig.name}`,
  description:
    'Browse real skilled-trades jobs, apprenticeships, trainee roles, and workforce opportunities from employers and public job boards.',
}

export default async function OpportunitiesPage() {
  const supabase = createClient()

  const [{ data: { user } }, directory] = await Promise.all([
    supabase.auth.getUser(),
    getPublicListings(supabase),
  ])

  let savedOpportunityIds: string[] = []

  if (user) {
    const { data: savedOpportunities, error: savedOpportunitiesError } =
      await supabase
        .from('saved_opportunities')
        .select('opportunity_id')
        .eq('user_id', user.id)

    if (savedOpportunitiesError) {
      console.error(
        'Failed to load saved job and apprenticeship IDs:',
        savedOpportunitiesError
      )
    }

    savedOpportunityIds =
      savedOpportunities?.map(
        (savedOpportunity) => savedOpportunity.opportunity_id
      ) ?? []
  }

  return (
    <ThemedPublicPage>
      <SiteNavbar />

      <section className="page-hero">
        <div className="section-shell relative py-12">
          <div className="max-w-4xl">
            <p className="eyebrow">Jobs & apprenticeships</p>

            <h1 className="page-title mt-6">
              Find a skilled-trades job or apprenticeship.
            </h1>

            <p className="lead-text mt-6 max-w-3xl">
              Browse reviewed listings and openings from employers’ job boards.
              Each listing shows where to apply.{' '}
              <Link href="/for-employers" className="underline underline-offset-4">
                Post a job
              </Link>
            </p>
          </div>
        </div>
      </section>

      <ThemedPublicSection className="pb-20">
        <div className="section-shell">
          <div className="pt-8">
            <OpportunitiesExplorer
              opportunities={directory.listings}
              unavailable={directory.unavailable}
              savedOpportunityIds={savedOpportunityIds}
            />
          </div>

          <section className="mt-8 rounded-[2rem] feature-panel p-8">
            <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-ara-primary ring-1 ring-ara-border">
                <GraduationCap className="h-8 w-8" />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-[0.3em] text-ara-primary">
                  Still preparing?
                </p>

                <h2 className="mt-4 text-3xl font-bold tracking-tight">
                  Training may be the better next step before applying.
                </h2>

                <p className="mt-4 max-w-4xl leading-7 text-ara-secondary">
                  If a listing requires experience, certification, tools, or
                  apprenticeship readiness, compare training programs before
                  submitting applications.
                </p>

                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                  <Link href="/programs" className="btn-primary">
                    Compare training programs
                  </Link>

                  <Link
                    href="/trades"
                    className="btn-outline"
                  >
                    Compare career paths
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </div>
      </ThemedPublicSection>
    </ThemedPublicPage>
  )
}
