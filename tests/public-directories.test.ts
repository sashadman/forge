import assert from 'node:assert/strict'
import test from 'node:test'
import { createClient } from '@supabase/supabase-js'
import type { Database } from '../lib/supabase/types'
import { parseBoardJobs, isOpen } from '../lib/opportunities/employer-boards'
import { getPublicPrograms, type ProgramFilters } from '../lib/training-data/public-programs'

const job = {
  id: 123,
  absolute_url: 'https://job-boards.greenhouse.io/rocketlab/jobs/123',
  title: 'Welder',
  location: { name: 'Long Beach, CA' },
  company_name: 'Rocket Lab',
  first_published: '2026-05-01T12:00:00Z',
}

test('board results require a recognized trade, U.S. location and matching employer link', () => {
  const jobs = parseBoardJobs('rocketlab', {
    jobs: [
      job,
      { ...job, title: 'Mechanical Engineer (HVAC)' },
      { ...job, location: { name: 'Auckland, New Zealand' } },
      { ...job, absolute_url: 'https://example.org/rocketlab/jobs/123' },
      { ...job, absolute_url: 'https://boards.greenhouse.io/spacex/jobs/123' },
      { ...job, id: 456 },
      null,
    ],
  })
  assert.equal(jobs.length, 1)
  assert.equal(jobs[0].trade_slug, 'welding')
  assert.equal(jobs[0].href, job.absolute_url)
})

test('cached listings are checked against publication and deadline on each read', () => {
  const [listing] = parseBoardJobs('rocketlab', { jobs: [job] })
  const now = Date.parse('2026-05-02T12:00:00Z')
  assert.equal(isOpen(listing, now), true)
  assert.equal(isOpen(listing, Date.parse(job.first_published) - 1), false)
  assert.equal(isOpen({ ...listing, deadline: new Date(now).toISOString() }, now), false)
  assert.equal(isOpen({ ...listing, deadline: 'invalid' }, now), false)
})

const filters: ProgramFilters = {
  q: '',
  page: 1,
  verifiedOnly: true,
  programType: 'all',
  state: 'all',
}

function programClient(responses: Response[]) {
  const urls: URL[] = []
  const client = createClient<Database>('https://example.test', 'anon', {
    global: {
      fetch: async input => {
        urls.push(new URL(String(input)))
        return responses.shift() ?? Response.json({}, { status: 400 })
      },
    },
  })
  return { client, urls }
}

const published = () => Response.json([{ id: 'reviewed', name: 'Welding' }], {
  headers: { 'Content-Range': '0-0/1' },
})

test('the initial program page reads only active, reviewed records without the broad RPC', async () => {
  const { client, urls } = programClient([published()])
  const result = await getPublicPrograms(client, filters)
  assert.equal(urls.length, 1)
  assert.equal(urls[0].pathname, '/rest/v1/programs')
  assert.equal(urls[0].searchParams.get('is_active'), 'eq.true')
  assert.equal(urls[0].searchParams.get('review_status'), 'in.(approved,admin_created)')
  assert.equal(result.programs[0].program_id, 'reviewed')
  assert.equal(result.total, 1)
  assert.equal(result.unavailable, false)
  assert.equal(result.reviewedOnlyFallback, false)
})

test('a failed broad search keeps the same filters and page on reviewed results', async t => {
  t.mock.method(console, 'error', () => {})
  const timeout = Response.json({ code: '57014' }, { status: 400 })
  const { client, urls } = programClient([timeout, published()])
  const result = await getPublicPrograms(client, {
    ...filters, verifiedOnly: false, q: 'welding', programType: 'community_college', state: 'CA', page: 2,
  })
  assert.equal(urls[0].pathname, '/rest/v1/rpc/search_public_training_programs')
  const params = urls[1].searchParams
  assert.equal(params.get('state'), 'eq.CA')
  assert.equal(params.get('program_type'), 'eq.community_college')
  assert.equal(params.get('offset'), '50')
  assert.match(params.get('or') ?? '', /name\.ilike\."\*welding\*"/)
  assert.equal(result.reviewedOnlyFallback, true)
  assert.equal(result.programs[0].name, 'Welding')
})

test('a database failure is distinct from a valid empty search', async t => {
  t.mock.method(console, 'error', () => {})
  const { client } = programClient([Response.json({}, { status: 403 }), Response.json([])])
  assert.equal((await getPublicPrograms(client, filters)).unavailable, true)
  assert.equal((await getPublicPrograms(client, filters)).unavailable, false)
})
