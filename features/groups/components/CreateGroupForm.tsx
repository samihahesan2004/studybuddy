'use client'

import { useState } from 'react'
import { Space_Mono, Manrope } from 'next/font/google'
import { createGroup } from '@/features/groups/api/actions'
import { TALKING_LEVELS, SESSION_LENGTHS, GROUP_VIBES } from '@/lib/groupOptions'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

const inputClass =
  'w-full rounded-sm border border-[#2A3440] bg-[#1D2733] px-3 py-2.5 text-[#EDEAE0] placeholder:text-[#5E6B7B] outline-none focus:border-[#F4C744] [color-scheme:dark]'

function Row({
  id,
  label,
  hint,
  required = false,
  children,
}: {
  id: string
  label: string
  hint: string
  required?: boolean
  children: React.ReactNode
}) {
  return (
    <div className="grid gap-3 border-t border-[#2A3440] py-6 sm:grid-cols-[250px_1fr] sm:gap-10">
      <div>
        <div className="flex items-center gap-2">
          <label htmlFor={id} className="text-sm font-medium text-[#EDEAE0]">
            {label}
          </label>
          <span className={`text-xs ${required ? 'text-[#F4C744]' : 'text-[#8FA0B3]'}`}>
            {required ? 'Required' : 'Optional'}
          </span>
        </div>
        <p className="mt-1 text-sm text-[#8FA0B3]">{hint}</p>
      </div>
      <div>{children}</div>
    </div>
  )
}

function Chips({
  name,
  options,
  value,
  onChange,
}: {
  name: string
  options: { value: string | number; label: string }[]
  value: string | number | null
  onChange: (v: string | number | null) => void
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <input type="hidden" name={name} value={value ?? ''} />
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={String(o.value)}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : o.value)}
            className={`rounded-full border px-3 py-1.5 text-sm transition ${
              active
                ? 'border-[#F4C744] bg-[#F4C744]/10 text-[#F4C744]'
                : 'border-[#2A3440] text-[#8FA0B3] hover:border-[#8FA0B3]'
            }`}
          >
            {o.label}
          </button>
        )
      })}
    </div>
  )
}

function Choice({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string; hint: string }[]
  value: string
  onChange: (v: string) => void
}) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {options.map((o) => {
        const active = value === o.value
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(o.value)}
            className={`rounded-sm border p-3 text-left transition ${
              active ? 'border-[#F4C744] bg-[#F4C744]/10' : 'border-[#2A3440] hover:border-[#8FA0B3]'
            }`}
          >
            <span className={`block text-sm font-medium ${active ? 'text-[#F4C744]' : 'text-[#EDEAE0]'}`}>
              {o.label}
            </span>
            <span className="mt-0.5 block text-xs text-[#8FA0B3]">{o.hint}</span>
          </button>
        )
      })}
    </div>
  )
}

export default function CreateGroupForm() {
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [format, setFormat] = useState('in_person')
  const [approval, setApproval] = useState('open')
  const [talking, setTalking] = useState<string | number | null>(null)
  const [session, setSession] = useState<string | number | null>(null)
  const [vibe, setVibe] = useState<string | number | null>(null)

  async function handleSubmit(formData: FormData) {
    setError(null)

    const when = formData.get('date_time') as string
    if (new Date(when).getTime() < Date.now()) {
      setError('Pick a date and time in the future.')
      return
    }

    formData.set('date_time', new Date(when).toISOString())
    formData.set('course_code', (formData.get('course_code') as string).trim().toUpperCase())

    setLoading(true)
    const result = await createGroup(formData)
    setLoading(false)
    if (result?.error) setError(result.error)
  }

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <form action={handleSubmit} className="mx-auto max-w-3xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">
          STUDYBUDDY
        </p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
          Create a study group
        </h1>
        <p className="mt-2 text-lg text-[#8FA0B3]">
          Tell people what, where and when. Add the details people need to decide if it fits.
        </p>

        <div className="mt-10">
          <Row
            id="title"
            label="Group name"
            hint="Something people will recognise at a glance."
            required
          >
            <input id="title" name="title" required placeholder="e.g. COMP9517 Exam Prep" className={inputClass} />
          </Row>

          <Row
            id="course_code"
            label="Course code"
            hint="The course this group is for. People taking it will see your group first."
            required
          >
            <input id="course_code" name="course_code" required placeholder="e.g. COMP9517" className={inputClass} />
          </Row>

          <Row
            id="description"
            label="What will you work on?"
            hint="A line or two so people know if it fits, like a topic, assignment or past papers."
          >
            <textarea
              id="description"
              name="description"
              rows={3}
              placeholder="e.g. Working through Assignment 1 together"
              className={inputClass}
            />
          </Row>

          <Row
            id="format"
            label="In person or online"
            hint="Choose how the group will meet."
            required
          >
            <input type="hidden" name="format" value={format} />
            <Choice
              value={format}
              onChange={setFormat}
              options={[
                { value: 'in_person', label: 'In person', hint: 'Meet at a place on or near campus' },
                { value: 'online', label: 'Online', hint: 'Meet over a video call' },
              ]}
            />
          </Row>

          {format === 'in_person' ? (
            <Row
              id="location"
              label="Address or meeting spot"
              hint="Be specific so people can find you, like a building, room or level."
              required
            >
              <input id="location" name="location" required placeholder="e.g. Main Library, Level 3" className={inputClass} />
            </Row>
          ) : (
            <Row
              id="meeting_link"
              label="Meeting link"
              hint="Zoom, Teams or Meet. Only people in the group will see it. Must start with https://"
              required
            >
              <input
                id="meeting_link"
                name="meeting_link"
                type="url"
                required
                placeholder="https://..."
                className={inputClass}
              />
            </Row>
          )}

          <Row
            id="date_time"
            label="When"
            hint="Sydney time. Choose the date, then the time, and check it says AM or PM."
            required
          >
            <input id="date_time" name="date_time" type="datetime-local" required className={inputClass} />
          </Row>

          <Row
            id="max_members"
            label="Maximum people"
            hint="Including you. Choose between 2 and 50. Once it's full, nobody else can join."
            required
          >
            <input
              id="max_members"
              name="max_members"
              type="number"
              min={2}
              max={50}
              defaultValue={10}
              required
              className={inputClass}
            />
          </Row>

          <Row
            id="requires_approval"
            label="Who can join"
            hint="Choose whether people join straight away or you check each request first."
            required
          >
            <input type="hidden" name="requires_approval" value={approval === 'approve' ? 'true' : 'false'} />
            <Choice
              value={approval}
              onChange={setApproval}
              options={[
                { value: 'open', label: 'Anyone can join instantly', hint: 'No waiting, people just join' },
                { value: 'approve', label: 'I approve each person', hint: 'You get a request and accept or decline' },
              ]}
            />
          </Row>

          <Row
            id="talking_level"
            label="How much talking?"
            hint="Helps people find a group that matches how they study."
          >
            <Chips name="talking_level" options={TALKING_LEVELS} value={talking} onChange={setTalking} />
          </Row>

          <Row
            id="session_length"
            label="How long is a session?"
            hint="A rough idea of how long you'll study for."
          >
            <Chips name="session_length" options={SESSION_LENGTHS} value={session} onChange={setSession} />
          </Row>

          <Row
            id="group_vibe"
            label="Overall vibe"
            hint="Pick the one that fits best. Tap again to clear."
          >
            <Chips name="group_vibe" options={GROUP_VIBES} value={vibe} onChange={setVibe} />
          </Row>
        </div>

        {error && <p className="border-t border-[#2A3440] pt-6 text-sm text-[#C1432E]">{error}</p>}

        <div className="border-t border-[#2A3440] pt-6">
          <button
            type="submit"
            disabled={loading}
            className="rounded-sm bg-[#F4C744] px-6 py-3 text-sm font-medium tracking-wide text-[#171F26] transition hover:bg-[#F4C744]/90 disabled:opacity-50"
          >
            {loading ? 'Creating...' : 'Create group'}
          </button>
        </div>
      </form>
    </div>
  )
}
