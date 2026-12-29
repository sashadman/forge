import { z } from 'zod'
import { US_STATES } from '@/lib/locations/us-states'

export const EMPLOYER_BOARDS = ['spacex', 'rocketlab'] as const
type Board = (typeof EMPLOYER_BOARDS)[number]

const jobSchema = z.object({
  id: z.number().int().positive(),
  title: z.string().trim().min(1),
  company_name: z.string().trim().min(1),
  location: z.object({ name: z.string() }),
  first_published: z.string(),
  application_deadline: z.string().nullish(),
  absolute_url: z.string().url(),
})

const trades: [RegExp, string][] = [
  [/\belectrician\b/i, 'electrical'],
  [/\bhvac (technician|mechanic|installer|apprentice)\b/i, 'hvac'],
  [/\b(plumber|plumbing|pipefitter)\b/i, 'plumbing'],
  [/\b(welder|welding technician)\b/i, 'welding'],
  [/\bcarpenter\b/i, 'carpentry'],
  [/\bmachinist\b/i, 'machining'],
  [/\bsolar (installer|technician)\b/i, 'solar'],
]

export function parseBoardJobs(board: Board, payload: unknown) {
  const { jobs } = z.object({ jobs: z.array(z.unknown()) }).parse(payload)

  return jobs.flatMap(raw => {
    const parsed = jobSchema.safeParse(raw)
    if (!parsed.success) return []
    const job = parsed.data
    const trade = trades.find(([pattern]) => pattern.test(job.title))?.[1]
    const location = job.location.name.trim()
    const state = location.split(', ').pop()
    if (!trade || !US_STATES.some(s => s.abbreviation === state)) return []

    const url = new URL(job.absolute_url)
    if (
      !['https://boards.greenhouse.io', 'https://job-boards.greenhouse.io'].includes(url.origin) ||
      url.pathname !== `/${board}/jobs/${job.id}`
    ) return []

    return [{
      id: `${board}-${job.id}`,
      title: job.title,
      employer: job.company_name,
      location,
      trade_slug: trade,
      opportunity_type: /\bapprentice(ship)?\b/i.test(job.title) ? 'apprenticeship' : 'job',
      href: url.href,
      postedAt: job.first_published,
      deadline: job.application_deadline,
    }]
  })
}

export type BoardJob = ReturnType<typeof parseBoardJobs>[number]

export function isOpen(job: BoardJob, now: number) {
  return Date.parse(job.postedAt) <= now &&
    (job.deadline == null || Date.parse(job.deadline) > now)
}
