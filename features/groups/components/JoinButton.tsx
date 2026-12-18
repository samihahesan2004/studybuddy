'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { joinGroup, leaveGroup } from '@/features/groups/api/membership'

type JoinButtonProps = {
  groupId: string
  requiresApproval: boolean
  status: 'pending' | 'approved' | 'declined' | null
  isCreator: boolean
  isFull: boolean
}

const quietButton =
  'text-sm text-[#8FA0B3] underline decoration-[#2A3440] underline-offset-4 hover:text-[#EDEAE0] disabled:opacity-50'

export default function JoinButton({
  groupId,
  requiresApproval,
  status,
  isCreator,
  isFull,
}: JoinButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState('')

  async function run(action: () => Promise<{ error: string | null }>) {
    setLoading(true)
    setError(null)
    const result = await action()
    setLoading(false)
    if (result.error) {
      setError(result.error)
    } else {
      router.refresh()
    }
  }

  if (isCreator) return null

  if (status === 'approved') {
    return (
      <div className="space-y-2">
        <p className="text-sm text-[#7FC79A]">You&apos;re in this group.</p>
        <button type="button" disabled={loading} onClick={() => run(() => leaveGroup(groupId))} className={quietButton}>
          Leave group
        </button>
        {error && <p className="text-sm text-[#C1432E]">{error}</p>}
      </div>
    )
  }

  if (status === 'pending') {
    return (
      <div className="space-y-2">
        <p className="text-sm text-[#F4C744]">Request sent. Check back here once the organiser has decided.</p>
        <button type="button" disabled={loading} onClick={() => run(() => leaveGroup(groupId))} className={quietButton}>
          Withdraw request
        </button>
        {error && <p className="text-sm text-[#C1432E]">{error}</p>}
      </div>
    )
  }

  if (status === 'declined') {
    return <p className="text-sm text-[#8FA0B3]">Your request to join wasn&apos;t accepted.</p>
  }

  if (isFull) {
    return <p className="text-sm text-[#8FA0B3]">This group is full.</p>
  }

  return (
    <div className="space-y-3">
      {requiresApproval && (
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          maxLength={200}
          placeholder="Say hi (optional)"
          className="w-full rounded-sm border border-[#2A3440] bg-[#1D2733] px-3 py-2.5 text-[#EDEAE0] placeholder:text-[#5E6B7B] outline-none focus:border-[#F4C744]"
        />
      )}
      <button
        type="button"
        disabled={loading}
        onClick={() => run(() => joinGroup(groupId, message))}
        className="rounded-sm bg-[#F4C744] px-5 py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50"
      >
        {loading ? 'One sec...' : requiresApproval ? 'Request to join' : 'Join group'}
      </button>
      {error && <p className="text-sm text-[#C1432E]">{error}</p>}
    </div>
  )
}
