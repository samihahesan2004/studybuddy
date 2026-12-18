'use client'

import { useState } from 'react'
import { setProfilePrivacy } from '@/features/profile/api/privacy'

export default function PrivacyToggle({ initialPrivate }: { initialPrivate: boolean }) {
  const [isPrivate, setIsPrivate] = useState(initialPrivate)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function choose(next: boolean) {
    if (next === isPrivate || loading) return
    setLoading(true)
    setError(null)
    const result = await setProfilePrivacy(next)
    setLoading(false)
    if (result.error) setError(result.error)
    else setIsPrivate(next)
  }

  const option = (active: boolean) =>
    `flex-1 rounded-sm border p-3 text-left transition disabled:opacity-50 ${
      active ? 'border-[#171F26] bg-[#171F26] text-[#F0EAD9]' : 'border-[#D8CCAE] text-[#6B6152] hover:border-[#9B8F72]'
    }`

  return (
    <div className="mb-8 rounded-sm border border-[#D8CCAE] bg-[#FBF7EC] p-5">
      <p className="text-sm font-medium text-[#171F26]">Who can see your profile</p>
      <div className="mt-3 flex gap-3">
        <button type="button" disabled={loading} onClick={() => choose(false)} className={option(!isPrivate)}>
          <span className="block text-sm font-medium">Public</span>
          <span className="mt-0.5 block text-xs opacity-80">Everyone sees your full profile</span>
        </button>
        <button type="button" disabled={loading} onClick={() => choose(true)} className={option(isPrivate)}>
          <span className="block text-sm font-medium">Private</span>
          <span className="mt-0.5 block text-xs opacity-80">Others only see your name and photo</span>
        </button>
      </div>
      {error && <p className="mt-2 text-sm text-[#C1432E]">{error}</p>}
    </div>
  )
}
