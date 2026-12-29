import type { Metadata } from 'next'
import { GraduationCap } from 'lucide-react'
import SiteNavbar from '@/components/layout/SiteNavbar'
import NextStepPanel from '@/components/ui/NextStepPanel'
import ProgramsExplorer from '@/components/programs/ProgramsExplorer'
import { getPublicPrograms, PAGE_SIZE } from '@/lib/training-data/public-programs'
import { createClient } from '@/lib/supabase/server'
import { siteConfig } from '@/config/site'
import BackLink from '@/components/ui/BackLink'
import ThemedPublicPage from '@/components/theme/ThemedPublicPage'
import ThemedPublicSection from '@/components/theme/ThemedPublicSection'

export const metadata: Metadata = {
  title: `Search Training Programs — ${siteConfig.name}`,
  description:
    'Search training programs, apprenticeships, community college pathways, workforce programs, and public-source listings by location, category, and verified status.',
}

type ProgramsPageProps = {
  searchParams?: Record<string, string | string[] | undefined>
}

function param(value: string | string[] | undefined) {
  return typeof value === 'string' ? value.trim() : ''
}

const PROGRAM_TYPES = [
  'all',
  'apprenticeship',
  'trade_school',
  'community_college',
  'workforce_program',
  'employer_training',
] as const

export default async function ProgramsPage({ searchParams }: ProgramsPageProps) {
  const supabase = createClient()
  const searchQuery = param(searchParams?.q).slice(0, 120)
  const selectedProgramType =
    PROGRAM_TYPES.find(type => type === param(searchParams?.programType)) ?? 'all'
  const selectedState = param(searchParams?.state) || 'all'
  const selectedVerifiedOnly = param(searchParams?.verified) !== 'false'
  const parsedPage = Number(param(searchParams?.page))
  const currentPage =
    Number.isSafeInteger(parsedPage) && parsedPage > 0 && parsedPage <= 100000
      ? parsedPage
      : 1

  const [{ data: { user } }, directory] = await Promise.all([
    supabase.auth.getUser(),
    getPublicPrograms(supabase, {
      q: searchQuery,
      programType: selectedProgramType,
      state: selectedState,
      verifiedOnly: selectedVerifiedOnly,
      page: currentPage,
    }),
  ])

  let savedProgramIds: string[] = []

  if (user) {
    const { data: savedPrograms, error: savedProgramsError } = await supabase
      .from('saved_programs')
      .select('program_id')
      .eq('user_id', user.id)

    if (savedProgramsError) {
      console.error(
        'Failed to load saved training program IDs:',
        savedProgramsError
      )
    }

    savedProgramIds =
      savedPrograms?.map((savedProgram) => savedProgram.program_id) ?? []
  }

  return (
    <ThemedPublicPage>
      <SiteNavbar />

      <section className="hero-dark">
        <div className="hero-fade" />

        <div className="section-shell relative py-12">
          <BackLink
            href="/trades"
            label="Back to career paths"
            variant="light"
          />

          <div className="mt-6 max-w-4xl">
            <p className="eyebrow-dark">Training programs</p>

            <h1 className="page-title-dark mt-6">
              Compare skilled-trades training programs.
            </h1>

            <p className="lead-text-dark mt-6 max-w-3xl">
              Start with reviewed programs, or include public sources to expand
              your search. Check dates, costs, and enrollment with the provider.
            </p>
          </div>
        </div>
      </section>

      <ThemedPublicSection className="pb-20">
        <div className="section-shell">
          <div className="pt-8">
            <ProgramsExplorer
              key={JSON.stringify([searchQuery, selectedProgramType, selectedState, selectedVerifiedOnly])}
              programs={directory.programs}
              unavailable={directory.unavailable}
              reviewedOnlyFallback={directory.reviewedOnlyFallback}
              savedProgramIds={savedProgramIds}
              searchQuery={searchQuery}
              currentPage={currentPage}
              totalPrograms={directory.total}
              pageSize={PAGE_SIZE}
              selectedProgramType={selectedProgramType}
              selectedState={selectedState}
              selectedVerifiedOnly={selectedVerifiedOnly}
            />
          </div>

          <div className="pt-8">
            <NextStepPanel
              title="Training should connect to a real career path."
              description="Use saved training programs to compare cost, duration, requirements, and how each pathway can move you toward real jobs or apprenticeships."
              primaryHref="/opportunities"
              primaryLabel="View jobs & apprenticeships"
              secondaryHref="/trades"
              secondaryLabel="Compare career paths"
              icon={<GraduationCap className="h-6 w-6" />}
            />
          </div>

        </div>
      </ThemedPublicSection>
    </ThemedPublicPage>
  )
}
