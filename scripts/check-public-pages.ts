// Run against a running Next server with real directory data. No JS is executed.
import assert from 'node:assert/strict'
import { TRADES, PROJECTION_PERIOD, WAGE_PERIOD, formatSalary } from '../utils/trades'

const site = process.argv[2] || 'http://localhost:3000'

async function getHtml(path: string) {
  const response = await fetch(new URL(path, site), {
    headers: { 'User-Agent': 'Googlebot' },
    signal: AbortSignal.timeout(20000),
  })
  assert.equal(response.status, 200, path)
  return (await response.text())
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
}

async function checkDirectory(path: string, destination: RegExp) {
  const html = await getHtml(path)
  const cards = html.match(/<article\b[^>]*>[\s\S]*?<\/article>/gi) ?? []
  assert.ok(cards.length > 0, `${path} has no listings in its initial HTML`)
  for (const card of cards) {
    assert.match(card, /<h3\b[^>]*>[^<]+<\/h3>/, `${path} missing listing title`)
    assert.match(card, destination, `${path} missing listing link`)
  }
  console.log(`${path} rendered ${cards.length} linked listings`)
}

async function checkJobsRedirect() {
  const response = await fetch(new URL('/jobs', site), { redirect: 'manual' })
  assert.ok([307, 308].includes(response.status))
  const location = response.headers.get('location')
  assert.ok(location, 'Missing HTTP Location header for /jobs')
  assert.equal(new URL(location, site).pathname, '/opportunities')
}

async function checkReadinessRedirect() {
  const html = await getHtml('/career-seeker')
  const mission = html
    .match(/<a\b[^>]*>[\s\S]*?<\/a>/gi)
    ?.find(link => link.includes('Build readiness'))
  assert.ok(mission, 'Missing Build readiness card')
  assert.match(mission, /href="\/auth\/sign-in\?next=\/dashboard\/readiness"/)
  const signInHtml = await getHtml('/auth/sign-in?next=/dashboard/readiness')
  assert.match(signInHtml, /Sign in to your account/)

  const response = await fetch(new URL('/dashboard/readiness', site), { redirect: 'manual' })
  assert.equal(response.status, 307, 'Signed-out visitors should be sent to sign in')
  const location = response.headers.get('location')
  assert.ok(location, 'Missing sign-in redirect for readiness')
  const signIn = new URL(location, site)
  assert.equal(signIn.pathname, '/auth/sign-in')
  assert.equal(signIn.searchParams.get('next'), '/dashboard/readiness')
}

async function checkTrades() {
  const directory = await getHtml('/trades')
  for (const trade of TRADES) {
    const page = await getHtml(`/trades/${trade.slug}`)
    for (const html of [page, directory]) {
      for (const value of [
        trade.bls.url, trade.bls.updated, formatSalary(trade.median_salary),
        WAGE_PERIOD, PROJECTION_PERIOD, `${trade.job_growth_rate}%`,
      ]) {
        assert.ok(html.includes(value), `${trade.slug} missing ${value}`)
      }
    }
    assert.doesNotMatch(page, /25%\+ annual growth/i)
  }
  console.log(`${TRADES.length} career paths include dated wages, projections and sources`)
}

Promise.all([
  checkReadinessRedirect(),
  checkJobsRedirect(),
  checkDirectory('/programs', /href="\/programs\/[^"]+"/),
  checkDirectory('/opportunities', /href="(?:\/(?:opportunities|jobs)\/|https:\/\/)[^"]+"/),
  checkTrades(),
]).catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
