'use client'

import { FormEvent, useState, useTransition } from 'react'
import { CheckCircle2, Loader2, XCircle } from 'lucide-react'
import { reviewProviderProgram } from '@/app/actions/provider-program-review'

type ReviewStatus = 'approved' | 'rejected' | 'needs_more_info'

type ProviderProgramReviewFormProps = {
  programId: string
  currentReviewStatus: string
  currentReviewNotes: string
}

const STATUS_OPTIONS: { value: ReviewStatus; label: string }[] = [
  { value: 'approved', label: 'Approve and publish' },
  { value: 'needs_more_info', label: 'Needs more information' },
  { value: 'rejected', label: 'Reject' },
]

function normalizeStatus(value: string): ReviewStatus {
  if (
    value === 'approved' ||
    value === 'rejected' ||
    value === 'needs_more_info'
  ) {
    return value
  }

  return 'approved'
}

export default function ProviderProgramReviewForm({
  programId,
  currentReviewStatus,
  currentReviewNotes,
}: ProviderProgramReviewFormProps) {
  const [status, setStatus] = useState<ReviewStatus>(
    normalizeStatus(currentReviewStatus)
  )
  const [reviewNotes, setReviewNotes] = useState(currentReviewNotes)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [isPending, startTransition] = useTransition()

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setError('')

    startTransition(async () => {
      try {
        await reviewProviderProgram({
          programId,
          status,
          reviewNotes,
        })

        setNotice(
          status === 'approved'
            ? 'Program approved and published.'
            : 'Program review status updated.'
        )
      } catch (caughtError) {
        console.error('Provider program review failed:', caughtError)

        setError(
          caughtError instanceof Error
            ? caughtError.message
            : 'Could not review provider program.'
        )
      }
    })
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-3xl border border-slate-200 bg-slate-50 p-5"
    >
      <p className="text-sm font-bold text-slate-950">Admin decision</p>

      <label className="mt-4 block">
        <span className="label">Review status</span>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as ReviewStatus)}
          className="input-field"
        >
          {STATUS_OPTIONS.map((statusOption) => (
            <option key={statusOption.value} value={statusOption.value}>
              {statusOption.label}
            </option>
          ))}
        </select>
      </label>

      <label className="mt-4 block">
        <span className="label">Admin notes</span>

        <textarea
          value={reviewNotes}
          onChange={(event) => setReviewNotes(event.target.value)}
          rows={6}
          className="input-field"
          placeholder="Explain approval, rejection, or what information is missing."
        />
      </label>

      {notice && (
        <div className="mt-4 rounded-2xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-ara-primary">
          {notice}
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-2xl border border-orange-200 bg-orange-50 px-4 py-3 text-sm font-semibold text-ara-primary">
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="btn-primary mt-5 w-full"
      >
        {isPending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : status === 'approved' ? (
          <CheckCircle2 className="h-4 w-4" />
        ) : (
          <XCircle className="h-4 w-4" />
        )}

        {isPending ? 'Saving...' : 'Save review decision'}
      </button>
    </form>
  )
}