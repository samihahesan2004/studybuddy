'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  sendFriendRequest,
  acceptFriendRequest,
  removeFriendship,
  type Friendship,
} from '@/features/friends/api/actions'

const primary =
  'rounded-sm bg-[#F4C744] px-5 py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50'
const quiet =
  'text-sm text-[#8FA0B3] underline decoration-[#2A3440] underline-offset-4 hover:text-[#EDEAE0] disabled:opacity-50'

export default function FriendButton({
  otherId,
  otherName,
  friendship,
  currentUserId,
}: {
  otherId: string
  otherName: string
  friendship: Friendship | null
  currentUserId: string
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirming, setConfirming] = useState(false)

  async function run(action: () => Promise<{ error: string | null }>) {
    setLoading(true)
    setError(null)
    const result = await action()
    setLoading(false)
    setConfirming(false)
    if (result.error) setError(result.error)
    else router.refresh()
  }

  let content: React.ReactNode

  if (!friendship) {
    content = (
      <button type="button" disabled={loading} className={primary} onClick={() => run(() => sendFriendRequest(otherId))}>
        {loading ? 'One sec...' : 'Add friend'}
      </button>
    )
  } else if (friendship.status === 'pending' && friendship.requester_id === currentUserId) {
    content = (
      <div className="space-y-2">
        <p className="text-sm text-[#F4C744]">Friend request sent.</p>
        <button type="button" disabled={loading} className={quiet} onClick={() => run(() => removeFriendship(friendship.id))}>
          Cancel request
        </button>
      </div>
    )
  } else if (friendship.status === 'pending') {
    content = (
      <div className="space-y-2">
        <p className="text-sm text-[#EDEAE0]">{otherName} sent you a friend request.</p>
        <div className="flex gap-3">
          <button type="button" disabled={loading} className={primary} onClick={() => run(() => acceptFriendRequest(friendship.id))}>
            Accept
          </button>
          <button
            type="button"
            disabled={loading}
            className="rounded-sm border border-[#2A3440] px-5 py-2.5 text-sm text-[#8FA0B3] hover:border-[#8FA0B3] disabled:opacity-50"
            onClick={() => run(() => removeFriendship(friendship.id))}
          >
            Decline
          </button>
        </div>
      </div>
    )
  } else {
    content = (
      <div className="space-y-3">
        <div className="flex items-center gap-4">
          <Link href={`/messages/${friendship.id}`} className={primary}>
            Message
          </Link>
          {!confirming && (
            <button type="button" className={quiet} onClick={() => setConfirming(true)}>
              Unfriend
            </button>
          )}
        </div>
        {confirming && (
          <p className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-[#8FA0B3]">Unfriend {otherName}? Your chat will be deleted.</span>
            <button
              type="button"
              disabled={loading}
              className="text-[#C1432E] hover:underline disabled:opacity-50"
              onClick={() => run(() => removeFriendship(friendship.id))}
            >
              Yes, unfriend
            </button>
            <button type="button" className="text-[#8FA0B3] hover:text-[#EDEAE0]" onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </p>
        )}
      </div>
    )
  }

  return (
    <div>
      {content}
      {error && <p className="mt-2 text-sm text-[#C1432E]">{error}</p>}
    </div>
  )
}
