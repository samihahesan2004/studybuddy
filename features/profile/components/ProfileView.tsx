'use client'

import { useState } from 'react'
import { Space_Mono, Manrope } from 'next/font/google'
import { updateProfile, uploadProfileImage } from '../api/actions'
import { SelectCard } from './SelectCard'
import { ChipMultiSelect } from './ChipMultiSelect'
import { LabeledSlider } from './LabeledSlider'
import { PromptPicker } from './PromptPicker'

import { DEGREE_TYPES } from './EssentialsStep'
import { PARTNER_NEEDS_OPTIONS, TALKING_ZONES } from './StudyHabitsStep'
import {
  STUDY_SPOT_OPTIONS,
  NOISE_OPTIONS,
  SESSION_LENGTH_OPTIONS,
  NIGHT_OWL_ZONES,
  SETUP_OPTIONS,
  DEADLINE_ZONES,
} from './VibeStep'
import { PROMPTS } from './PromptStep'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

type Profile = {
  name: string
  avatar_url: string | null
  bio_long: string | null
  verified: boolean
  degree_type: string | null
  degree: string | null
  major: string | null
  year_number: number | null
  courses: string[] | null
  study_partner_needs: string[] | null
  talking_while_studying: number | null
  study_spot: string | null
  study_spot_other: string | null
  study_noise: string[] | null
  study_noise_other: string | null
  spotify_url: string | null
  session_length: string | null
  night_owl_score: number | null
  setup_organisation: string | null
  setup_photo_url: string | null
  deadline_start_score: number | null
  prompt_answers: Record<string, string> | null
}

function labelFor(options: { value: string; label: string }[], value: string | null) {
  return options.find((o) => o.value === value)?.label ?? value
}

function zoneLabel(zones: string[], value: number | null) {
  if (!value) return null
  return zones[Math.max(0, Math.min(value - 1, zones.length - 1))]
}

export function ProfileView({ profile }: { profile: Profile }) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url ?? '')
  const [bio, setBio] = useState(profile.bio_long ?? '')
  const [coursesInput, setCoursesInput] = useState((profile.courses ?? []).join(', '))
  const [degreeType, setDegreeType] = useState<string | null>(profile.degree_type)
  const [degree, setDegree] = useState(profile.degree ?? '')
  const [major, setMajor] = useState(profile.major ?? '')
  const [yearNumber, setYearNumber] = useState(profile.year_number ?? 1)

  const [partnerNeeds, setPartnerNeeds] = useState<string[]>(profile.study_partner_needs ?? [])
  const [talkingScore, setTalkingScore] = useState(profile.talking_while_studying ?? 3)

  const [studySpot, setStudySpot] = useState<string | null>(profile.study_spot)
  const [studySpotOther, setStudySpotOther] = useState(profile.study_spot_other ?? '')
  const [noise, setNoise] = useState<string[]>(profile.study_noise ?? [])
  const [noiseOther, setNoiseOther] = useState(profile.study_noise_other ?? '')
  const [spotifyUrl, setSpotifyUrl] = useState(profile.spotify_url ?? '')
  const [sessionLength, setSessionLength] = useState<string | null>(profile.session_length)
  const [nightOwlScore, setNightOwlScore] = useState(profile.night_owl_score ?? 4)
  const [setupOrganisation, setSetupOrganisation] = useState<string | null>(profile.setup_organisation)
  const [setupPhotoUrl, setSetupPhotoUrl] = useState(profile.setup_photo_url ?? '')
  const [deadlineScore, setDeadlineScore] = useState(profile.deadline_start_score ?? 3)

  const [promptAnswers, setPromptAnswers] = useState<Record<string, string>>(profile.prompt_answers ?? {})

  const [displayProfile, setDisplayProfile] = useState<Profile>(profile)

async function handleSave() {
  setSaving(true)
  setError(null)

  const updates = {
    avatar_url: avatarUrl,
    bio_long: bio,
    courses: coursesInput.split(',').map((c) => c.trim().toUpperCase()).filter(Boolean),
    degree_type: degreeType,
    degree,
    major,
    year_number: yearNumber,
    study_partner_needs: partnerNeeds,
    talking_while_studying: talkingScore,
    study_spot: studySpot,
    study_spot_other: studySpotOther,
    study_noise: noise,
    study_noise_other: noiseOther,
    spotify_url: spotifyUrl,
    session_length: sessionLength,
    night_owl_score: nightOwlScore,
    setup_organisation: setupOrganisation,
    setup_photo_url: setupPhotoUrl,
    deadline_start_score: deadlineScore,
    prompt_answers: promptAnswers,
  }

  const result = await updateProfile(updates)

  setSaving(false)
  if (result.error) {
    setError(result.error)
    return
  }
  setDisplayProfile({ ...displayProfile, ...updates })
  setEditing(false)
}

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] relative min-h-[calc(100vh-65px)] overflow-hidden bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-3xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">
          STUDYBUDDY · MEMBER PROFILE
        </p>
        <h1 className="mt-6 max-w-2xl font-[family-name:var(--font-display)] text-4xl font-bold leading-[1.1] text-[#EDEAE0] sm:text-5xl">
          {editing ? 'Edit your profile.' : `${profile.name.split(' ')[0]}'s profile.`}
        </h1>

        <div className="relative mt-10">
          <div
            className="absolute -top-9 right-2 flex h-20 w-20 rotate-[9deg] items-center justify-center rounded-full border-2 border-[#C1432E] text-center"
            style={{ opacity: 0.85 }}
          >
            <span className="whitespace-pre font-[family-name:var(--font-display)] text-[11px] font-bold leading-tight tracking-wide text-[#C1432E]">
              {editing ? 'EDITING' : 'MEMBER\nCARD'}
            </span>
          </div>

          <div className="rounded-sm border border-[#E4DAC3] bg-[#FBF8F0] p-6 shadow-[0_1px_0_#E4DAC3] sm:p-10">
            {!editing ? (
              <ViewMode profile={displayProfile} onEdit={() => setEditing(true)} />
            ) : (
              <EditMode
                {...{
                  avatarUrl, setAvatarUrl,
                  bio, setBio,
                  coursesInput, setCoursesInput,
                  degreeType, setDegreeType,
                  degree, setDegree,
                  major, setMajor,
                  yearNumber, setYearNumber,
                  partnerNeeds, setPartnerNeeds,
                  talkingScore, setTalkingScore,
                  studySpot, setStudySpot,
                  studySpotOther, setStudySpotOther,
                  noise, setNoise,
                  noiseOther, setNoiseOther,
                  spotifyUrl, setSpotifyUrl,
                  sessionLength, setSessionLength,
                  nightOwlScore, setNightOwlScore,
                  setupOrganisation, setSetupOrganisation,
                  setupPhotoUrl, setSetupPhotoUrl,
                  deadlineScore, setDeadlineScore,
                  promptAnswers, setPromptAnswers,
                  saving,
                  error,
                  onSave: handleSave,
                  onCancel: () => setEditing(false),
                }}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function ViewMode({ profile, onEdit }: { profile: Profile; onEdit: () => void }) {
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-5">
        {profile.avatar_url ? (
          <img src={profile.avatar_url} alt={profile.name} className="h-20 w-20 rounded-full border border-[#D8CCAE] object-cover" />
        ) : (
          <div className="h-20 w-20 rounded-full border border-[#D8CCAE] bg-[#F0EAD9]" />
        )}
        <div>
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#171F26]">
            {profile.name} {profile.verified && <span className="ml-1 text-sm text-[#3F7D53]">✓ verified</span>}
          </h2>
          <p className="mt-1 text-sm text-[#6B6152]">
            {[profile.degree_type, profile.year_number ? `Year ${profile.year_number}` : null, profile.major]
              .filter(Boolean)
              .join(' · ')}
          </p>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="ml-auto rounded-sm border border-[#D8CCAE] px-4 py-2 text-sm text-[#6B6152] hover:border-[#9B8F72]"
        >
          Edit profile
        </button>
      </div>

      {profile.bio_long && <p className="text-lg text-[#171F26]">{profile.bio_long}</p>}

      <Section title="Courses">
        <div className="flex flex-wrap gap-2">
          {(profile.courses ?? []).map((c) => (
            <span key={c} className="rounded-full border border-[#D8CCAE] px-3 py-1 text-sm text-[#6B6152]">
              {c}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Study habits">
        <Field
          label="What I need from a study partner"
          value={(profile.study_partner_needs ?? []).map((v) => labelFor(PARTNER_NEEDS_OPTIONS, v)).join(', ')}
        />
        <Field label="Talking while studying" value={zoneLabel(TALKING_ZONES, profile.talking_while_studying)} />
      </Section>

      <Section title="Vibe">
        <Field
          label="Study spot"
          value={profile.study_spot === 'other' ? profile.study_spot_other : labelFor(STUDY_SPOT_OPTIONS, profile.study_spot)}
        />
        <Field label="Background noise" value={(profile.study_noise ?? []).map((v) => labelFor(NOISE_OPTIONS, v)).join(', ')} />
        <Field label="Session length" value={labelFor(SESSION_LENGTH_OPTIONS, profile.session_length)} />
        <Field label="Night owl / early bird" value={zoneLabel(NIGHT_OWL_ZONES, profile.night_owl_score)} />
        <Field label="Setup" value={labelFor(SETUP_OPTIONS, profile.setup_organisation)} />
        <Field label="Starts studying" value={zoneLabel(DEADLINE_ZONES, profile.deadline_start_score)} />
        {profile.setup_photo_url && (
          <div>
            <p className="text-sm text-[#9B8F72]">Study corner</p>
            <img
              src={profile.setup_photo_url}
              alt="Study corner"
              className="mt-2 h-32 w-32 rounded-sm border border-[#D8CCAE] object-cover"
            />
          </div>
        )}
      </Section>

      {Object.keys(profile.prompt_answers ?? {}).length > 0 && (
        <Section title="Prompts">
          <div className="space-y-4">
            {Object.entries(profile.prompt_answers ?? {}).map(([key, answer]) => {
              const prompt = PROMPTS.find((p) => p.key === key)
              if (!prompt || !answer) return null
              return (
                <div key={key}>
                  <p className="text-sm text-[#9B8F72]">{prompt.label}</p>
                  <p className="text-base text-[#171F26]">{answer}</p>
                </div>
              )
            })}
          </div>
        </Section>
      )}
    </div>
  )
}

type EditModeProps = {
  avatarUrl: string; setAvatarUrl: (v: string) => void
  bio: string; setBio: (v: string) => void
  coursesInput: string; setCoursesInput: (v: string) => void
  degreeType: string | null; setDegreeType: (v: string) => void
  degree: string; setDegree: (v: string) => void
  major: string; setMajor: (v: string) => void
  yearNumber: number; setYearNumber: (v: number) => void
  partnerNeeds: string[]; setPartnerNeeds: (v: string[]) => void
  talkingScore: number; setTalkingScore: (v: number) => void
  studySpot: string | null; setStudySpot: (v: string) => void
  studySpotOther: string; setStudySpotOther: (v: string) => void
  noise: string[]; setNoise: (v: string[]) => void
  noiseOther: string; setNoiseOther: (v: string) => void
  spotifyUrl: string; setSpotifyUrl: (v: string) => void
  sessionLength: string | null; setSessionLength: (v: string) => void
  nightOwlScore: number; setNightOwlScore: (v: number) => void
  setupOrganisation: string | null; setSetupOrganisation: (v: string) => void
  setupPhotoUrl: string; setSetupPhotoUrl: (v: string) => void
  deadlineScore: number; setDeadlineScore: (v: number) => void
  promptAnswers: Record<string, string>; setPromptAnswers: (v: Record<string, string>) => void
  saving: boolean
  error: string | null
  onSave: () => void
  onCancel: () => void
}

function EditMode(props: EditModeProps) {
  const {
    avatarUrl, setAvatarUrl, bio, setBio, coursesInput, setCoursesInput,
    degreeType, setDegreeType, degree, setDegree, major, setMajor, yearNumber, setYearNumber,
    partnerNeeds, setPartnerNeeds, talkingScore, setTalkingScore,
    studySpot, setStudySpot, studySpotOther, setStudySpotOther,
    noise, setNoise, noiseOther, setNoiseOther, spotifyUrl, setSpotifyUrl,
    sessionLength, setSessionLength, nightOwlScore, setNightOwlScore,
    setupOrganisation, setSetupOrganisation, setupPhotoUrl, setSetupPhotoUrl,
    deadlineScore, setDeadlineScore,
    promptAnswers, setPromptAnswers, saving, error, onSave, onCancel,
  } = props

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h2 className="font-[family-name:var(--font-display)] text-2xl font-bold text-[#171F26]">Edit profile</h2>
        <div className="flex gap-4">
          <button type="button" onClick={onCancel} disabled={saving} className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26] disabled:opacity-50">
            Cancel
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={saving}
            className="rounded-sm bg-[#171F26] px-6 py-3 text-sm font-medium tracking-wide text-[#F7F2E7] transition hover:bg-[#232D38] disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-[#C1432E]">Didn&apos;t go through: {error}</p>}

      <Section title="About">
        <PhotoField
          label="Profile photo"
          url={avatarUrl}
          onUploaded={setAvatarUrl}
          onRemove={() => setAvatarUrl('')}
          folder="avatars"
          round
        />
        <LabeledTextarea label="Bio" value={bio} onChange={setBio} maxLength={300} />
      </Section>

      <Section title="Academic">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Degree type</label>
        <SelectCard options={DEGREE_TYPES} selected={degreeType} onSelect={setDegreeType} />
        <LabeledInput label="Degree" value={degree} onChange={setDegree} />
        <LabeledInput label="Major" value={major} onChange={setMajor} />
        <LabeledInput label="Year" value={String(yearNumber)} onChange={(v) => setYearNumber(Number(v) || 1)} />
        <LabeledInput label="Courses (comma separated)" value={coursesInput} onChange={setCoursesInput} />
      </Section>

      <Section title="Study habits">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">What I need from a study partner</label>
        <ChipMultiSelect options={PARTNER_NEEDS_OPTIONS} selected={partnerNeeds} onChange={setPartnerNeeds} />
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Talking while studying</label>
        <LabeledSlider zones={TALKING_ZONES} value={talkingScore} onChange={setTalkingScore} />
      </Section>

      <Section title="Vibe">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Study spot</label>
        <SelectCard options={STUDY_SPOT_OPTIONS} selected={studySpot} onSelect={setStudySpot} />
        {studySpot === 'other' && <LabeledInput label="Where" value={studySpotOther} onChange={setStudySpotOther} />}

        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Background noise</label>
        <ChipMultiSelect
          options={NOISE_OPTIONS}
          selected={noise}
          onChange={setNoise}
          otherValue={noiseOther}
          onOtherChange={setNoiseOther}
        />
        {noise.includes('other') && <LabeledInput label="Spotify link" value={spotifyUrl} onChange={setSpotifyUrl} />}

        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Session length</label>
        <SelectCard options={SESSION_LENGTH_OPTIONS} selected={sessionLength} onSelect={setSessionLength} />

        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Night owl / early bird</label>
        <LabeledSlider zones={NIGHT_OWL_ZONES} value={nightOwlScore} onChange={setNightOwlScore} />

        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">Setup organisation</label>
        <SelectCard options={SETUP_OPTIONS} selected={setupOrganisation} onSelect={setSetupOrganisation} />

        <PhotoField
          label="Study corner photo (optional)"
          url={setupPhotoUrl}
          onUploaded={setSetupPhotoUrl}
          onRemove={() => setSetupPhotoUrl('')}
          folder="setup-photos"
        />

        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">When you start studying for a deadline</label>
        <LabeledSlider zones={DEADLINE_ZONES} value={deadlineScore} onChange={setDeadlineScore} />
      </Section>

      <Section title="Prompts">
        <p className="text-xs text-[#6B6152]">Tap any prompt below to answer it, including ones you skipped earlier.</p>
        <PromptPicker prompts={PROMPTS} answers={promptAnswers} onChange={setPromptAnswers} />
      </Section>
    </div>
  )
}

function PhotoField({
  label,
  url,
  onUploaded,
  onRemove,
  folder,
  round = false,
}: {
  label: string
  url: string
  onUploaded: (url: string) => void
  onRemove: () => void
  folder: string
  round?: boolean
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setError(null)
    setUploading(true)

    const formData = new FormData()
    formData.append('file', file)

    const result = await uploadProfileImage(formData, folder)

    setUploading(false)

    if (result.error) {
      setError(result.error)
      return
    }
    if (result.url) {
      onUploaded(result.url)
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium tracking-wide text-[#6B6152]">{label}</label>
      {url ? (
        <div className="flex items-center gap-4">
          <img
            src={url}
            alt={label}
            className={`h-20 w-20 border border-[#D8CCAE] object-cover ${round ? 'rounded-full' : 'rounded-sm'}`}
          />
          <button
            type="button"
            onClick={onRemove}
            className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
          >
            Remove
          </button>
        </div>
      ) : (
        <div>
          <label className="inline-block cursor-pointer rounded-sm border border-[#D8CCAE] px-4 py-2 text-sm text-[#6B6152] hover:border-[#9B8F72]">
            {uploading ? 'Uploading...' : 'Choose a photo'}
            <input type="file" accept="image/*" onChange={handleUpload} disabled={uploading} className="hidden" />
          </label>
          {error && <p className="mt-2 text-sm text-[#C1432E]">Didn&apos;t go through: {error}</p>}
        </div>
      )}
    </div>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-[#D8CCAE] pt-6">
      <h3 className="text-sm font-medium tracking-wide text-[#9B8F72]">{title}</h3>
      {children}
    </section>
  )
}

function Field({ label, value }: { label: string; value: string | null | undefined }) {
  if (!value) return null
  return (
    <div>
      <p className="text-sm text-[#9B8F72]">{label}</p>
      <p className="text-base text-[#171F26]">{value}</p>
    </div>
  )
}

function LabeledInput({ label, value, onChange, maxLength }: { label: string; value: string; onChange: (v: string) => void; maxLength?: number }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium tracking-wide text-[#6B6152]">{label}</label>
      <input
        type="text"
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
      />
    </div>
  )
}

function LabeledTextarea({ label, value, onChange, maxLength }: { label: string; value: string; onChange: (v: string) => void; maxLength?: number }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">{label}</label>
        {maxLength && <span className="text-xs text-[#9B8F72]">{value.length}/{maxLength}</span>}
      </div>
      <textarea
        value={value}
        rows={3}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-none border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
      />
    </div>
  )
}