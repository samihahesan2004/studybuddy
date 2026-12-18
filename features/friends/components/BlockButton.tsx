'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { blockUser } from '@/features/friends/api/blocks'

export default function BlockButton({ otherId, otherName }: { otherId: string; otherName: string }) {
  const router = useRouter()
  const [confirming, setConfirming] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function block() {
    setLoading(true)
    setError(null)
    const result = await blockUser(otherId)
    if (result.error) {
      setLoading(false)
      setError(result.error)
      return
    }
    router.push('/people')
    router.refresh()
  }

  if (!confirming) {
    return (
      <div>
        <button
          type="button"
          onClick={() => setConfirming(true)}
          className="text-sm text-[#8FA0B3] underline decoration-[#2A3440] underline-offset-4 hover:text-[#C1432E]"
        >
          Block
        </button>
        {error && <p className="mt-2 text-sm text-[#C1432E]">{error}</p>}
      </div>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <span className="text-[#EDEAE0]">
        Block {otherName}? You&apos;ll be removed as friends and won&apos;t see each other.
      </span>
      <button
        type="button"
        disabled={loading}
        onClick={block}
        className="rounded-sm bg-[#C1432E] px-3 py-1.5 text-[#EDEAE0] hover:bg-[#C1432E]/90 disabled:opacity-50"
      >
        {loading ? 'Blocking...' : 'Block'}
      </button>
      <button
        type="button"
        disabled={loading}
        onClick={() => setConfirming(false)}
        className="text-[#8FA0B3] hover:text-[#EDEAE0]"
      >
        Cancel
      </button>
    </div>
  )
}
