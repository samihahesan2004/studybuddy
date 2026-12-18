'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile } from '../api/actions'
import { SelectCard } from './SelectCard'

export const DEGREE_TYPES = [
  { value: 'undergrad', label: 'Undergrad' },
  { value: 'postgrad', label: 'Postgrad' },
]

type EssentialsStepProps = {
  initialCourses?: string[]
  initialDegreeType?: string | null
  initialYearNumber?: string
  initialDegree?: string
  initialMajor?: string
}

export function EssentialsStep({
  initialCourses = [],
  initialDegreeType = null,
  initialYearNumber = '',
  initialDegree = '',
  initialMajor = '',
}: EssentialsStepProps) {
  const [courses, setCourses] = useState<string[]>(initialCourses)
  const [letterPart, setLetterPart] = useState('')
  const [numberPart, setNumberPart] = useState('')
  const [otherCourseInput, setOtherCourseInput] = useState('')
  const [useOtherFormat, setUseOtherFormat] = useState(false)
  const [degreeType, setDegreeType] = useState<string | null>(initialDegreeType)
  const [yearNumber, setYearNumber] = useState(initialYearNumber)
  const [degree, setDegree] = useState(initialDegree)
  const [major, setMajor] = useState(initialMajor)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const isSubmitting = useRef(false)

  const router = useRouter()

  function addCourseFromBoxes() {
    const letters = letterPart.trim().toUpperCase()
    const numbers = numberPart.trim()
    if (letters.length === 4 && /^[A-Z]{4}$/.test(letters) && numbers.length === 4 && /^\d{4}$/.test(numbers)) {
      const code = `${letters}${numbers}`
      if (!courses.includes(code)) {
        setCourses([...courses, code])
      }
      setLetterPart('')
      setNumberPart('')
    }
  }

  function addOtherCourse() {
    const trimmed = otherCourseInput.trim()
    if (trimmed && !courses.includes(trimmed)) {
      setCourses([...courses, trimmed])
    }
    setOtherCourseInput('')
  }

  function removeCourse(course: string) {
    setCourses(courses.filter((c) => c !== course))
  }

  async function saveAndGo(nextStep: number) {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    setSaveError(null)
    const result = await updateProfile({
      courses,
      degree_type: degreeType,
      year_number: yearNumber.trim() === '' ? null : Number(yearNumber),
      degree,
      major,
      onboarding_step: nextStep,
    })
    if (result.error) {
      isSubmitting.current = false
      setSaving(false)
      setSaveError(result.error)
      return
    }
    router.push(`/onboarding/${nextStep}`)
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#9B8F72]">
          STEP 1
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#171F26]">
          The essentials
        </h2>
        <p className="mt-2 text-base text-[#6B6152]">fill in as many or as little as you want</p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Courses/subjects
        </label>
        <p className="text-sm text-[#9B8F72]">4 letters + 4 numbers, e.g. COMP 3900, case doesn&apos;t matter</p>

        {courses.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {courses.map((course) => (
              <span
                key={course}
                className="flex items-center gap-2 rounded-full border border-[#C1432E] bg-[#C1432E]/5 px-4 py-1.5 text-sm text-[#171F26]"
              >
                {course}
                <button
                  type="button"
                  onClick={() => removeCourse(course)}
                  className="text-[#9B8F72] hover:text-[#171F26]"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        )}

        {!useOtherFormat ? (
          <div className="flex items-center gap-3 pt-1">
            <input
              type="text"
              value={letterPart}
              onChange={(e) => setLetterPart(e.target.value.slice(0, 4))}
              maxLength={4}
              placeholder="COMP"
              className="w-24 border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-center text-base uppercase text-[#171F26] outline-none focus:border-[#C1432E]"
            />
            <span className="text-lg text-[#9B8F72]">+</span>
            <input
              type="text"
              value={numberPart}
              onChange={(e) => setNumberPart(e.target.value.replace(/\D/g, '').slice(0, 4))}
              maxLength={4}
              placeholder="3900"
              className="w-24 border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-center text-base text-[#171F26] outline-none focus:border-[#C1432E]"
            />
            <button
              type="button"
              onClick={addCourseFromBoxes}
              className="rounded-sm border border-[#D8CCAE] px-4 py-2 text-sm text-[#6B6152] hover:border-[#9B8F72]"
            >
              add
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-3 pt-1">
            <input
              type="text"
              value={otherCourseInput}
              onChange={(e) => setOtherCourseInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addOtherCourse()
                }
              }}
              placeholder="type it however it makes sense"
              className="flex-1 border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
            />
            <button
              type="button"
              onClick={addOtherCourse}
              className="rounded-sm border border-[#D8CCAE] px-4 py-2 text-sm text-[#6B6152] hover:border-[#9B8F72]"
            >
              add
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setUseOtherFormat(!useOtherFormat)}
          className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
        >
          {useOtherFormat ? 'use the standard format instead' : "doesn't fit the format? click here"}
        </button>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Undergrad or postgrad
        </label>
        <SelectCard options={DEGREE_TYPES} selected={degreeType} onSelect={setDegreeType} />
      </div>

      <div>
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          What year are you in
        </label>
        <input
          type="number"
          min={1}
          max={10}
          value={yearNumber}
          onChange={(e) => setYearNumber(e.target.value)}
          placeholder="e.g. 2"
          className="mt-2 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Degree
        </label>
        <input
          type="text"
          value={degree}
          onChange={(e) => setDegree(e.target.value)}
          placeholder="e.g. Bachelor of Computer Science"
          className="mt-2 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
        />
      </div>

      <div>
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Major (optional)
        </label>
        <input
          type="text"
          value={major}
          onChange={(e) => setMajor(e.target.value)}
          placeholder="e.g. Artificial Intelligence"
          className="mt-2 w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
        />
      </div>

      {saveError && (
        <p className="text-sm text-[#C1432E]">Didn&apos;t go through: {saveError}</p>
      )}

      <div className="flex items-center justify-between pt-3">
        <button
          type="button"
          onClick={() => saveAndGo(2)}
          className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
        >
          Skip for now
        </button>
        <button
          type="button"
          onClick={() => saveAndGo(2)}
          disabled={saving}
          className="rounded-sm bg-[#171F26] px-7 py-3.5 text-base font-medium tracking-wide text-[#F7F2E7] transition hover:bg-[#232D38] disabled:opacity-50"
        >
          {saving ? 'One sec...' : 'Next'}
        </button>
      </div>
    </div>
  )
}