'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { removeMember } from '@/features/groups/api/membership'

export default function RemoveMemberButton({
  groupId,
  userId,
  name,
}: {
  groupId: string
  userId: string
  name: string
}) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function remove() {
    setLoading(true)
    setError(null)
    const result = await removeMember(groupId, userId)
    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
  }

  if (!confirming) {
    return (
      <button
        type="button"
        onClick={() => setConfirming(true)}
        className="text-sm text-[#8FA0B3] underline decoration-[#2A3440] underline-offset-4 hover:text-[#C1432E]"
      >
        Remove
      </button>
    )
  }

  return (
    <span className="flex items-center gap-3 text-sm">
      <span className="text-[#8FA0B3]">Remove {name}?</span>
      <button
        type="button"
        disabled={loading}
        onClick={remove}
        className="text-[#C1432E] hover:underline disabled:opacity-50"
      >
        {loading ? 'Removing...' : 'Yes, remove'}
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => setConfirming(false)}
        className="text-[#8FA0B3] hover:text-[#EDEAE0]"
      >
        Cancel
      </button>
      {error && <span className="text-xs text-[#C1432E]">{error}</span>}
    </span>
  )
}
