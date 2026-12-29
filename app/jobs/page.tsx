import { redirect } from 'next/navigation'

// Emit an HTTP Location header even for clients that do not run JavaScript.
export const dynamic = 'force-dynamic'

// Keep one public directory for reviewed listings and external job feeds.
// Stored job detail pages remain at /jobs/[id].
export default function JobsPage() {
  redirect('/opportunities')
}
