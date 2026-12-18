'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { decideRequest } from '@/features/groups/api/membership'

export default function RequestActions({ groupId, userId }: { groupId: string; userId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function decide(decision: 'approved' | 'declined') {
    setLoading(true)
    setError(null)
    const result = await decideRequest(groupId, userId, decision)
    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
  }

  return (
    <div className="shrink-0 text-right">
      <div className="flex gap-2">
        <button
          type="button"
          disabled={loading}
          onClick={() => decide('approved')}
          className="rounded-sm bg-[#F4C744] px-3 py-1.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50"
        >
          Accept
        </button>
        <button
          type="button"
          disabled={loading}
          onClick={() => decide('declined')}
          className="rounded-sm border border-[#2A3440] px-3 py-1.5 text-sm text-[#8FA0B3] hover:border-[#8FA0B3] disabled:opacity-50"
        >
          Decline
        </button>
      </div>
      {error && <p className="mt-1 text-xs text-[#C1432E]">{error}</p>}
    </div>
  )
}
