'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '../api/actions'
import { PromptPicker } from './PromptPicker'

export const PROMPTS = [
  { key: 'unpopular_opinion', label: 'Unpopular study opinion', long: true },
  { key: 'module_ending_me', label: 'The module currently ending me' },
  { key: 'fun_subject', label: 'Subject I\u2019d study for fun even if it weren\u2019t compulsory' },
  { key: 'useless_fact', label: 'Most useless thing I\u2019ve memorised for a class and never forgot' },
  { key: 'procrastinate_by', label: 'I will 100% procrastinate by' },
  { key: 'talk_to_me_about', label: 'Come find me if you want to talk about', long: true },
  { key: 'study_snack', label: 'Best study snack' },
  { key: 'cant_study_without', label: 'The one app or tool I can\u2019t study without' },
]

type PromptStepProps = {
  initialAnswers?: Record<string, string>
}

export function PromptStep({ initialAnswers = {} }: PromptStepProps) {
  const [answers, setAnswers] = useState<Record<string, string>>(initialAnswers)
  const [saving, setSaving] = useState(false)
  const isSubmitting = useRef(false)

  const router = useRouter()

  async function save(step?: number) {
    await updateProfile({
      prompt_answers: answers,
      ...(step !== undefined ? { onboarding_step: step } : {}),
    })
  }

  async function goNext() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save(5)
    router.push('/onboarding/5')
  }

  async function goBack() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save()
    router.push('/onboarding/3')
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#9B8F72]">
          STEP 4
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#171F26]">
          Tell us your business
        </h2>
      </div>

      <PromptPicker prompts={PROMPTS} answers={answers} onChange={setAnswers} recommendedMin={2} />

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