'use client'

import { useMemo, useState } from 'react'
import { useRouter } from 'next/navigation'
import { X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

type RemoveSavedProgramButtonProps = {
  programId: string
}

export default function RemoveSavedProgramButton({
  programId,
}: RemoveSavedProgramButtonProps) {
  const router = useRouter()
  const supabase = useMemo(() => createClient(), [])

  const [removing, setRemoving] = useState(false)
  const [error, setError] = useState('')

  async function removeSavedProgram() {
    if (removing) return

    setRemoving(true)
    setError('')

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Please sign in again.')
      setRemoving(false)
      return
    }

    const { error: savedProgramError } = await supabase
      .from('saved_programs')
      .delete()
      .eq('user_id', user.id)
      .eq('program_id', programId)

    if (savedProgramError) {
      console.error('Failed to remove saved program:', savedProgramError)
      setError('Could not remove saved program.')
      setRemoving(false)
      return
    }

    const { error: pipelineError } = await supabase
      .from('program_pipeline')
      .delete()
      .eq('user_id', user.id)
      .eq('program_id', programId)

    if (pipelineError) {
      console.error('Failed to remove program pipeline record:', pipelineError)
      setError('Saved program was removed, but pipeline cleanup failed.')
      setRemoving(false)
      router.refresh()
      return
    }

    router.refresh()
  }

  return (
    <div>
      <button
        type="button"
        onClick={removeSavedProgram}
        disabled={removing}
        className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-600 transition hover:border-orange-200 hover:bg-orange-50 hover:text-ara-primary disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-ara-muted"
      >
        <X className="h-4 w-4" />
        {removing ? 'Removing...' : 'Remove'}
      </button>

      {error && <p className="mt-2 text-sm text-ara-primary">{error}</p>}
    </div>
  )
}