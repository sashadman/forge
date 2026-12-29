import Link from 'next/link'
import { US_STATES } from '@/lib/locations/us-states'
import type { Program } from '@/lib/training-data/public-programs'
import {
  ArrowRight,
  ExternalLink,
  GraduationCap,
  MapPin,
  Search,
  SlidersHorizontal,
} from 'lucide-react'
import SaveProgramButton from '@/components/programs/SaveProgramButton'

type ProgramsExplorerProps = {
  programs: Program[]
  savedProgramIds: string[]
  searchQuery: string
  currentPage: number
  totalPrograms: number
  pageSize: number
  selectedProgramType: string
  selectedState: string
  selectedVerifiedOnly: boolean
  unavailable: boolean
  reviewedOnlyFallback: boolean
}

const PROGRAM_TYPE_OPTIONS = [
  { value: 'all', label: 'All program types' },
  { value: 'apprenticeship', label: 'Apprenticeships' },
  { value: 'trade_school', label: 'Trade schools' },
  { value: 'community_college', label: 'Community colleges' },
  { value: 'workforce_program', label: 'Workforce programs' },
  { value: 'employer_training', label: 'Employer training' },
]

const STATE_OPTIONS = ['all', 'National', ...US_STATES.map(state => state.abbreviation)]

function formatProgramType(type: string) {
  return type
    .split('_')
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(' ')
}

function formatTradeSlug(value: string) {
  return value
    .split('-')
    .map((word) => word[0]?.toUpperCase() + word.slice(1))
    .join(' ')
}

function formatStateOption(stateOption: string) {
  if (stateOption === 'all') return 'All states'
  if (stateOption === 'National') return 'National / online'
  return stateOption
}

function hasActiveFilters({
  searchTerm,
  programType,
  state,
  verifiedOnly,
}: {
  searchTerm: string
  programType: string
  state: string
  verifiedOnly: boolean
}) {
  return (
    searchTerm.trim().length > 0 ||
    programType !== 'all' ||
    state !== 'all' ||
    !verifiedOnly
  )
}

function buildProgramsHref({
  q,
  page,
  programType,
  state,
  verifiedOnly,
}: {
  q: string
  page: number
  programType: string
  state: string
  verifiedOnly: boolean
}) {
  const params = new URLSearchParams()

  if (q.trim()) params.set('q', q.trim())
  if (page > 1) params.set('page', String(page))
  if (programType !== 'all') params.set('programType', programType)
  if (state !== 'all') params.set('state', state)
  if (!verifiedOnly) params.set('verified', 'false')

  const queryString = params.toString()

  return queryString ? `/programs?${queryString}` : '/programs'
}

function getProgramHref(program: Program) {
  if (program.record_kind === 'program' && program.slug) {
    return `/programs/${program.slug}`
  }

  return program.website_url || program.source_url || null
}

function getTrustBadge(program: Program) {
  if (program.record_kind === 'program') {
    return 'Reviewed by Ara Skills'
  }

  return 'Confirm with provider'
}

function getFreshnessText(program: Program) {
  const dateValue = program.updated_at || program.published_at

  if (!dateValue) return 'Confirm details with provider'

  const date = new Date(dateValue)

  if (Number.isNaN(date.getTime())) return 'Confirm details with provider'

  return `Updated ${date.toLocaleDateString('en-US', {
    timeZone: 'UTC',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })}`
}

export default function ProgramsExplorer({
  programs,
  savedProgramIds,
  searchQuery,
  currentPage,
  totalPrograms,
  pageSize,
  selectedProgramType,
  selectedState,
  selectedVerifiedOnly,
  unavailable,
  reviewedOnlyFallback,
}: ProgramsExplorerProps) {
  const savedProgramIdSet = new Set(savedProgramIds)

  const activeFilters = hasActiveFilters({
    searchTerm: searchQuery,
    programType: selectedProgramType,
    state: selectedState,
    verifiedOnly: selectedVerifiedOnly,
  })

  const hasPreviousPage = currentPage > 1
  const hasNextPage = totalPrograms > currentPage * pageSize
  const totalPages = Math.max(1, Math.ceil(totalPrograms / pageSize))

  const previousPageHref = buildProgramsHref({
    q: searchQuery,
    page: currentPage - 1,
    programType: selectedProgramType,
    state: selectedState,
    verifiedOnly: selectedVerifiedOnly,
  })

  const nextPageHref = buildProgramsHref({
    q: searchQuery,
    page: currentPage + 1,
    programType: selectedProgramType,
    state: selectedState,
    verifiedOnly: selectedVerifiedOnly,
  })

  return (
    <div className="space-y-8">
      <section className="content-panel">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <p className="eyebrow">Training program directory</p>

            <h2 className="section-title mt-3">Search training programs</h2>

            <p className="muted-text mt-3 max-w-2xl">
              Search by program, school, trade, or city.
            </p>
          </div>

          {!unavailable && (
            <p className="badge-slate whitespace-nowrap">
              {totalPrograms.toLocaleString('en-US')} training programs
            </p>
          )}
        </div>

        <form
          action="/programs"
          method="get"
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-[1.2fr_0.8fr_0.6fr_auto_auto_auto]"
        >
          <div className="program-search-field">
            <Search className="h-5 w-5" style={{ color: 'var(--text-muted)' }} />

            <input
              type="search"
              name="q"
              aria-label="Search training programs"
              defaultValue={searchQuery}
              maxLength={120}
              placeholder="Search provider, program, city, state, trade..."
              className="program-search-input"
            />
          </div>

          <select
            name="programType"
            aria-label="Program type"
            defaultValue={selectedProgramType}
            className="select-field"
          >
            {PROGRAM_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <select
            name="state"
            aria-label="State"
            defaultValue={selectedState}
            className="select-field"
          >
            {STATE_OPTIONS.map((stateOption) => (
              <option key={stateOption} value={stateOption}>
                {formatStateOption(stateOption)}
              </option>
            ))}
          </select>
          <label className="program-filter-toggle">
            <input
              type="checkbox"
              name="verified"
              value="false"
              defaultChecked={!selectedVerifiedOnly}
              className="rounded"
            />
            <span>Include public sources</span>
          </label>

          <button type="submit" className="btn-secondary rounded-2xl px-4 py-3">
            Search
          </button>

          <Link href="/programs" className="btn-outline rounded-2xl px-4 py-3">
            <SlidersHorizontal className="h-4 w-4" />
            Clear
          </Link>
        </form>

        <p className="program-info-note">
          Ara Skills reviews published programs. Additional public-source
          listings are labeled “Confirm with provider.”
        </p>
      </section>

      {reviewedOnlyFallback && !unavailable && (
        <p className="card" role="status">
          Public-source search is temporarily unavailable. Showing reviewed programs only.
        </p>
      )}

      {unavailable ? (
        <div className="card p-10 text-center" role="alert">
          <h3 className="text-2xl font-bold">We couldn’t load training programs.</h3>
          <p className="mt-3">Try again shortly or browse the training sources.</p>
          <Link href="/training-sources" className="btn-secondary mt-6">
            Browse training sources
          </Link>
        </div>
      ) : programs.length === 0 ? (
        <div className="card border-dashed p-10 text-center">
          <h3 className="text-2xl font-bold">
            {activeFilters || currentPage > 1
              ? 'No matching training programs found'
              : 'No reviewed programs are available yet'}
          </h3>
          <p className="program-empty-copy mx-auto mt-3 max-w-2xl">
            Try a different location or include public sources in your search.
          </p>
          <Link href={activeFilters || currentPage > 1 ? '/programs' : '/training-sources'} className="btn-secondary mt-6">
            {activeFilters || currentPage > 1 ? 'Clear filters' : 'Browse training sources'}
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-6 lg:grid-cols-2">
            {programs.map((program) => {
              const programHref = getProgramHref(program)
              const trustBadge = getTrustBadge(program)
              const freshnessText = getFreshnessText(program)
              const canSave =
                program.record_kind === 'program' && Boolean(program.program_id)
              const isSaved =
                canSave && program.program_id
                  ? savedProgramIdSet.has(program.program_id)
                  : false

              const badges = (
                <div className="flex flex-wrap gap-2">
                  <span className="badge-primary">
                    {formatProgramType(program.program_type)}
                  </span>

                  <span className="badge-slate">{program.state}</span>

                  <span className="badge-slate">
                    {formatTradeSlug(program.trade_slug)}
                  </span>

                  <span className="badge-slate">{trustBadge}</span>
                </div>
              )

              const cardIcon = (
                <GraduationCap className="h-8 w-8 shrink-0 text-orange-500" />
              )

              const cardMeta = (
                <>
                  <div className="program-card-meta mt-5 grid gap-3 text-sm sm:grid-cols-2">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" style={{ color: 'var(--text-muted)' }} />

                      <span>
                        {program.location}, {program.state}
                      </span>
                    </div>

                    <div>
                      <span className="program-card-meta-label">
                        Duration:
                      </span>{' '}
                      {program.duration || 'See provider'}
                    </div>

                    <div>
                      <span className="program-card-meta-label">
                        Cost:
                      </span>{' '}
                      {program.cost || 'See provider'}
                    </div>

                    <div>
                      <span className="program-card-meta-label">
                        Status:
                      </span>{' '}
                      {program.record_kind === 'program'
                        ? 'Reviewed by Ara Skills'
                        : 'Confirm with provider'}
                    </div>
                  </div>

                  <p className="program-card-freshness mt-4 text-xs font-semibold uppercase tracking-[0.2em]">
                    {freshnessText}
                  </p>

                  <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    {program.record_kind === 'program' && program.slug ? (
                      <Link
                        href={`/programs/${program.slug}`}
                        className="btn-secondary flex-1"
                      >
                        View program
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    ) : null}

                    {programHref && program.record_kind === 'candidate' ? (
                      <Link
                        href={programHref}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-secondary flex-1"
                      >
                        View source
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    ) : null}

                    {program.website_url ? (
                      <Link
                        href={program.website_url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn-outline flex-1"
                      >
                        Provider site
                        <ExternalLink className="h-4 w-4" />
                      </Link>
                    ) : null}

                    {canSave && program.program_id ? (
                      <SaveProgramButton
                        programId={program.program_id}
                        initiallySaved={isSaved}
                      />
                    ) : null}
                  </div>
                </>
              )

              return (
                <article key={program.directory_id} className="card program-card">
                  {programHref ? (
                    <Link
                      href={programHref}
                      target={
                        program.record_kind === 'candidate'
                          ? '_blank'
                          : undefined
                      }
                      rel={
                        program.record_kind === 'candidate'
                          ? 'noreferrer'
                          : undefined
                      }
                      className="group block"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          {badges}

                          <h3 className="program-card-title mt-4 text-2xl font-bold tracking-tight">
                            {program.name}
                          </h3>

                          <p className="program-card-provider mt-2 font-semibold">
                            {program.provider_name}
                          </p>
                        </div>

                        {cardIcon}
                      </div>

                      <p className="program-card-description mt-4 line-clamp-3 text-sm leading-6">
                        {program.description}
                      </p>
                    </Link>
                  ) : (
                    <div>
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          {badges}

                          <h3 className="program-card-title mt-4 text-2xl font-bold tracking-tight">
                            {program.name}
                          </h3>

                          <p className="program-card-provider mt-2 font-semibold">
                            {program.provider_name}
                          </p>
                        </div>

                        {cardIcon}
                      </div>

                      <p className="program-card-description mt-4 line-clamp-3 text-sm leading-6">
                        {program.description}
                      </p>
                    </div>
                  )}

                  {cardMeta}
                </article>
              )
            })}
          </div>

          <div className="card flex flex-col items-center justify-between gap-4 p-5 sm:flex-row">
            <p className="program-pagination-copy text-sm font-semibold">
              Page {currentPage} of {totalPages.toLocaleString()} ·{' '}
              {totalPrograms.toLocaleString()} total programs
            </p>

            <div className="flex gap-3">
              {hasPreviousPage ? (
                <Link href={previousPageHref} className="btn-outline">
                  Previous
                </Link>
              ) : (
                <span className="btn-outline btn-disabled pointer-events-none">
                  Previous
                </span>
              )}

              {hasNextPage ? (
                <Link href={nextPageHref} className="btn-secondary">
                  Next
                </Link>
              ) : (
                <span className="btn-secondary btn-disabled pointer-events-none">
                  Next
                </span>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
