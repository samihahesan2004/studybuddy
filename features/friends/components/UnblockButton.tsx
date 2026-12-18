'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { unblockUser } from '@/features/friends/api/blocks'

export default function UnblockButton({ userId }: { userId: string }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function unblock() {
    setLoading(true)
    await unblockUser(userId)
    router.refresh()
  }

  return (
    <button
      type="button"
      disabled={loading}
      onClick={unblock}
      className="rounded-sm border border-[#2A3440] px-3 py-1.5 text-sm text-[#EDEAE0] hover:border-[#F4C744] disabled:opacity-50"
    >
      {loading ? '...' : 'Unblock'}
    </button>
  )
}
