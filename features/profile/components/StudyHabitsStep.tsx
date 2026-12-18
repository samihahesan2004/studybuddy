'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '../api/actions'
import { ChipMultiSelect } from './ChipMultiSelect'
import { LabeledSlider } from './LabeledSlider'

export const PARTNER_NEEDS_OPTIONS = [
  { value: 'laugh_with', label: 'Someone I can laugh with' },
  { value: 'explains_content', label: 'Someone who can actually explain the content' },
  { value: 'silent_company', label: 'Silent company, no talking' },
  { value: 'zero_expectations', label: 'Zero expectations, just a warm body in the room' },
]

export const TALKING_ZONES = [
  "Silent, don't even breathe near me",
  'Work talk only, questions about the content, nothing else',
  'Work talk plus the occasional vent',
  "Happy to chat, as long as we're both still getting stuff done",
  "Half study session, half hangout, let's be real",
]

type StudyHabitsStepProps = {
  initialPartnerNeeds?: string[]
  initialTalkingScore?: number
}

export function StudyHabitsStep({
  initialPartnerNeeds = [],
  initialTalkingScore = 3,
}: StudyHabitsStepProps) {
  const [partnerNeeds, setPartnerNeeds] = useState<string[]>(initialPartnerNeeds)
  const [talkingScore, setTalkingScore] = useState(initialTalkingScore)
  const [saving, setSaving] = useState(false)
  const isSubmitting = useRef(false)

  const router = useRouter()

  async function save(step?: number) {
    await updateProfile({
      study_partner_needs: partnerNeeds,
      talking_while_studying: talkingScore,
      ...(step !== undefined ? { onboarding_step: step } : {}),
    })
  }

  async function goNext() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save(3)
    router.push('/onboarding/3')
  }

  async function goBack() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save()
    router.push('/onboarding/1')
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#9B8F72]">
          STEP 2
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#171F26]">
          How you study
        </h2>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          What I need from a study partner
        </label>
        <ChipMultiSelect options={PARTNER_NEEDS_OPTIONS} selected={partnerNeeds} onChange={setPartnerNeeds} />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Talking while studying
        </label>
        <LabeledSlider zones={TALKING_ZONES} value={talkingScore} onChange={setTalkingScore} />
      </div>

      <div className="flex items-center justify-between pt-3">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={goBack}
            disabled={saving}
            className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26] disabled:opacity-50"
          >
            Back
          </button>
          <button
            type="button"
            onClick={goNext}
            className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
          >
            Skip for now
          </button>
        </div>
        <button
          type="button"
          onClick={goNext}
          disabled={saving}
          className="rounded-sm bg-[#171F26] px-7 py-3.5 text-base font-medium tracking-wide text-[#F7F2E7] transition hover:bg-[#232D38] disabled:opacity-50"
        >
          {saving ? 'One sec...' : 'Next'}
        </button>
      </div>
    </div>
  )
}