import 'server-only'

import { unstable_cache } from 'next/cache'
import type { createClient } from '@/lib/supabase/server'
import { EMPLOYER_BOARDS, isOpen, parseBoardJobs } from './employer-boards'

export type Listing = {
  id: string
  title: string
  opportunity_type: string
  trade_slug: string
  location: string
  employer: string
  employerVerified: boolean
  verification_status: string
  href: string
  source_name?: string
  postedAt?: string
  pay_range?: string
  schedule?: string
  description?: string
  applyUrl?: string
  saveId?: string
}

// Cache only the small public subset. The raw employer feeds can exceed
// Next's fetch cache size limit, and saved status must stay request-scoped.
const readBoard = unstable_cache(
  async (board: (typeof EMPLOYER_BOARDS)[number]) => {
    const response = await fetch(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`, {
      cache: 'no-store',
      signal: AbortSignal.timeout(3500),
    })
    if (!response.ok) throw new Error(`${board} returned ${response.status}`)
    return { jobs: parseBoardJobs(board, await response.json()), fetchedAt: Date.now() }
  },
  ['public-trade-jobs-v2'],
  { revalidate: 1800 }
)

async function getEmployerJobs() {
  const results = await Promise.allSettled(EMPLOYER_BOARDS.map(board => readBoard(board)))
  const now = Date.now()
  let unavailable = false
  const jobs = results.flatMap(result => {
    // Discard old snapshots if repeated revalidation failures leave a stale cache.
    if (result.status === 'rejected' || now - result.value.fetchedAt > 86400000) {
      unavailable = true
      console.error('Employer job board unavailable', result.status === 'rejected' && result.reason)
      return []
    }
    return result.value.jobs.filter(job => isOpen(job, now))
  })
  jobs.sort((a, b) => Date.parse(b.postedAt) - Date.parse(a.postedAt))
  return { jobs, unavailable }
}

export async function getPublicListings(client: ReturnType<typeof createClient>) {
  const now = new Date().toISOString()
  const [opportunities, jobs, boards] = await Promise.all([
    client.from('opportunities')
      .select(`
        id, title, slug, opportunity_type, trade_slug, location, state,
        pay_range, schedule, description, application_url, external_url,
        source_name, verification_status, employers(name, is_verified)
      `)
      .eq('is_active', true)
      .in('verification_status', ['source_verified', 'admin_reviewed', 'employer_verified'])
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .order('created_at', { ascending: false }),
    client.from('jobs')
      .select(`
        id, title, company_name, location, city, state, trade_category,
        employment_type, salary_text, description_summary, source_name,
        is_external, apply_url, source_url, posted_at
      `)
      .eq('status', 'active')
      .or('is_verified.eq.true,and(is_external.eq.true,source_type.eq.government_api,source_name.eq.USAJOBS)')
      .or(`expires_at.is.null,expires_at.gt.${now}`)
      .or(`posted_at.is.null,posted_at.lte.${now}`)
      .order('posted_at', { ascending: false }),
    getEmployerJobs(),
  ])

  if (opportunities.error) console.error('Opportunity search failed:', opportunities.error)
  if (jobs.error) console.error('Job search failed:', jobs.error)

  const listings: Listing[] = (opportunities.data ?? []).map(row => {
    const employer = Array.isArray(row.employers) ? row.employers[0] : row.employers
    return {
      id: row.id,
      saveId: row.id,
      href: `/opportunities/${row.slug}`,
      title: row.title,
      opportunity_type: row.opportunity_type,
      trade_slug: row.trade_slug,
      location: [row.location, row.state].filter(Boolean).join(', '),
      employer: employer?.name || 'Employer listing',
      employerVerified: Boolean(employer?.is_verified),
      verification_status: row.verification_status,
      source_name: row.source_name,
      description: row.description,
      pay_range: row.pay_range,
      schedule: row.schedule,
      applyUrl: row.application_url || row.external_url,
    }
  })

  for (const job of jobs.data ?? []) {
    listings.push({
      id: `job-${job.id}`,
      href: `/jobs/${job.id}`,
      title: job.title,
      opportunity_type: 'job',
      trade_slug: job.trade_category?.toLowerCase() || 'other',
      location: [job.city, job.state].filter(Boolean).join(', ') || job.location || 'See listing',
      employer: job.company_name,
      employerVerified: false,
      verification_status: job.is_external ? 'source_verified' : 'employer_verified',
      source_name: job.source_name,
      postedAt: job.posted_at,
      pay_range: job.salary_text,
      schedule: job.employment_type,
      description: job.description_summary,
      applyUrl: job.apply_url || job.source_url,
    })
  }

  const seen = new Set(listings.map(listing => listing.applyUrl?.split('?')[0]))
  for (const job of boards.jobs) {
    const url = job.href.split('?')[0]
    if (seen.has(url)) continue
    seen.add(url)
    listings.push({
      ...job,
      employerVerified: false,
      verification_status: 'source_verified',
      source_name: 'Employer job board via Greenhouse',
    })
  }

  return {
    listings,
    unavailable: Boolean(opportunities.error || jobs.error || boards.unavailable),
  }
}
