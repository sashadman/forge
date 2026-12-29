import type { createClient } from '@/lib/supabase/server'
import type { Database } from '@/lib/supabase/types'

export type Program = Omit<
  Database['public']['Functions']['search_public_training_programs']['Returns'][number],
  'total_count'
>

type Client = ReturnType<typeof createClient>
type ProgramType = Database['public']['Enums']['program_type']

export type ProgramFilters = {
  q: string
  programType: ProgramType | 'all'
  state: string
  verifiedOnly: boolean
  page: number
}

export const PAGE_SIZE = 50

// The broad search includes public-source candidates and can time out on a
// full directory scan. Published programs have their own small, indexed table.
async function reviewedPrograms(client: Client, filters: ProgramFilters) {
  const { q, programType, state, page } = filters
  const offset = (page - 1) * PAGE_SIZE
  let query = client
    .from('programs')
    .select(
      'id, slug, name, provider_name, program_type, trade_slug, location, state, duration, cost, description, website_url, source_url, review_status, data_origin, source_candidate_id, provider_profile_id, published_at, updated_at',
      { count: 'exact' }
    )
    .eq('is_active', true)
    .in('review_status', ['approved', 'admin_created'])

  if (programType !== 'all') query = query.eq('program_type', programType)
  if (state === 'National') query = query.in('state', ['National', 'US'])
  else if (state !== 'all') query = query.eq('state', state)
  if (q) {
    // PostgREST .or() takes raw filter syntax. Quote the pattern as a value.
    const pattern = q.replace(/["\\]/g, '\\$&').replace(/[_*%]/g, ' ')
    const fields = ['name', 'provider_name', 'location', 'state', 'trade_slug', 'description']
    query = query.or(fields.map(field => `${field}.ilike."*${pattern}*"`).join(','))
  }

  const { data, count, error } = await query
    .order('provider_profile_id', { nullsFirst: false })
    .order('name')
    .order('id')
    .range(offset, offset + PAGE_SIZE - 1)

  if (error) console.error('Failed to load published training programs:', error)

  const programs: Program[] = (data ?? []).map(({ id, ...row }) => ({
    ...row,
    directory_id: `program-${id}`,
    record_kind: 'program',
    program_id: id,
    candidate_id: null,
    verification_rank: row.provider_profile_id ? 1 : 2,
  }))

  return {
    programs,
    total: count ?? programs.length,
    unavailable: Boolean(error),
    reviewedOnlyFallback: !filters.verifiedOnly,
  }
}

export async function getPublicPrograms(client: Client, filters: ProgramFilters) {
  if (!filters.verifiedOnly) {
    const { data, error } = await client
      .rpc('search_public_training_programs', {
        search_text: filters.q,
        program_type_filter: filters.programType,
        state_filter: filters.state,
        verification_filter: 'all',
        page_number: filters.page,
        page_size: PAGE_SIZE,
      })
      .abortSignal(AbortSignal.timeout(4000))

    if (!error && data) {
      return {
        programs: data,
        total: Number(data[0]?.total_count ?? 0),
        unavailable: false,
        reviewedOnlyFallback: false,
      }
    }
    console.error('Public-source program search failed:', error)
  }

  return reviewedPrograms(client, filters)
}
