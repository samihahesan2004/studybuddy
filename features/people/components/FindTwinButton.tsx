'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { drawTwin } from '@/features/people/api/twin'

export default function FindTwinButton() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<string | null>(null)

  async function find() {
    setLoading(true)
    setMessage(null)
    const result = await drawTwin()
    setLoading(false)
    if (result.error) {
      setMessage(result.error)
    } else if (!result.found) {
      setMessage('No one is a 50% match or higher right now. Try again later, it won\u2019t use up today\u2019s search.')
    } else {
      router.refresh()
    }
  }

  return (
    <div>
      <button
        type="button"
        disabled={loading}
        onClick={find}
        className="rounded-sm bg-[#F4C744] px-5 py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 disabled:opacity-50"
      >
        {loading ? 'Searching...' : 'Find my study twin'}
      </button>
      {message && <p className="mt-3 text-sm text-[#8FA0B3]">{message}</p>}
    </div>
  )
}
