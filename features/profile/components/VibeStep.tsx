'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile, uploadProfileImage } from '../api/actions'
import { SelectCard } from './SelectCard'
import { ChipMultiSelect } from './ChipMultiSelect'
import { LabeledSlider } from './LabeledSlider'

export const STUDY_SPOT_OPTIONS = [
  { value: 'own_desk', label: 'My own desk (revolutionary, I know)' },
  { value: 'library_silent', label: 'Library, silent floor' },
  { value: 'library_fake_silent', label: 'Library, the "silent" floor where everyone\u2019s on a call' },
  { value: 'cafe', label: 'Café' },
  { value: 'bed', label: 'My bed' },
  { value: 'floor', label: 'The floor, for some reason' },
  { value: 'plug_socket', label: 'Wherever has a free plug socket' },
  { value: 'backrooms', label: 'The backrooms, a random empty room I guard with my life' },
  { value: 'maccas', label: 'McDonald\u2019s car park at 11pm' },
  { value: 'outside', label: 'Outside/on the grass when it\u2019s nice' },
  { value: 'cliff', label: 'A cliff' },
  { value: 'other', label: 'Other' },
]

export const NOISE_OPTIONS = [
  { value: 'kpop', label: 'K-pop' },
  { value: 'lofi', label: 'Lo-fi beats' },
  { value: 'city_pop', label: 'City pop' },
  { value: 'pop', label: 'Pop, whatever\u2019s in the charts' },
  { value: 'edm', label: 'Rave/EDM' },
  { value: 'imaginary_concert', label: 'Full concert in my head, no actual sound' },
  { value: 'silence', label: 'Dead silence' },
  { value: 'white_noise', label: 'White noise / rain sounds' },
  { value: 'true_crime', label: 'A true crime podcast I\u2019m not even watching' },
  { value: 'same_5_songs', label: 'The same 5 songs on repeat, forever' },
  { value: 'cafe_ambient', label: 'Whatever\u2019s playing at the café' },
  { value: 'other', label: 'Other' },
]

export const SESSION_LENGTH_OPTIONS = [
  { value: '25min', label: '25 min' },
  { value: '45min', label: '45 min' },
  { value: '90min', label: '90 min' },
  { value: 'until_pass_out', label: 'Until I want to pass out' },
  { value: 'until_hungry', label: 'Until I get hungry' },
  { value: 'what_is_a_break', label: 'What is a break' },
  { value: 'ignore_timer', label: 'I set a timer and ignore it anyway' },
]

export const NIGHT_OWL_ZONES = [
  'Crack of dawn',
  'Early morning',
  'Mid-morning, reasonable person hours',
  'Whenever, no strong feelings',
  'Afternoon person',
  'Evening grind',
  'Well past midnight',
  '3am and thriving',
]

export const SETUP_OPTIONS = [
  { value: 'very_organised', label: 'Very organised, everything has a place' },
  { value: 'pretty_organised', label: 'Pretty organised, I know where most things are' },
  { value: 'average', label: "Average, it works for me, don't judge" },
  { value: 'bit_messy', label: 'A bit messy, organised chaos' },
  { value: 'disaster', label: 'Total disaster, I give up' },
]

export const DEADLINE_ZONES = [
  'Weeks ahead',
  'The week before',
  'Two days before',
  'The night before',
  'Started 40 minutes ago',
]

type VibeStepProps = {
  initialStudySpot?: string | null
  initialStudySpotOther?: string
  initialNoise?: string[]
  initialNoiseOther?: string
  initialSpotifyUrl?: string
  initialSessionLength?: string | null
  initialNightOwlScore?: number
  initialSetupOrganisation?: string | null
  initialSetupPhotoUrl?: string
  initialDeadlineScore?: number
}

export function VibeStep({
  initialStudySpot = null,
  initialStudySpotOther = '',
  initialNoise = [],
  initialNoiseOther = '',
  initialSpotifyUrl = '',
  initialSessionLength = null,
  initialNightOwlScore = 4,
  initialSetupOrganisation = null,
  initialSetupPhotoUrl = '',
  initialDeadlineScore = 3,
}: VibeStepProps) {
  const [studySpot, setStudySpot] = useState<string | null>(initialStudySpot)
  const [studySpotOther, setStudySpotOther] = useState(initialStudySpotOther)
  const [noise, setNoise] = useState<string[]>(initialNoise)
  const [noiseOther, setNoiseOther] = useState(initialNoiseOther)
  const [spotifyUrl, setSpotifyUrl] = useState(initialSpotifyUrl)
  const [sessionLength, setSessionLength] = useState<string | null>(initialSessionLength)
  const [nightOwlScore, setNightOwlScore] = useState(initialNightOwlScore)
  const [setupOrganisation, setSetupOrganisation] = useState<string | null>(initialSetupOrganisation)
  const [setupPhotoUrl, setSetupPhotoUrl] = useState(initialSetupPhotoUrl)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [deadlineScore, setDeadlineScore] = useState(initialDeadlineScore)
  const [saving, setSaving] = useState(false)
  const isSubmitting = useRef(false)

  const router = useRouter()

  async function save(step?: number) {
    await updateProfile({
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
      ...(step !== undefined ? { onboarding_step: step } : {}),
    })
  }

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError(null)
    setUploadingPhoto(true)

    const formData = new FormData()
    formData.append('file', file)

    const result = await uploadProfileImage(formData, 'setup-photos')

    setUploadingPhoto(false)

    if (result.error) {
      setUploadError(result.error)
      return
    }

    if (result.url) {
      setSetupPhotoUrl(result.url)
    }
  }

  function removePhoto() {
    setSetupPhotoUrl('')
    setUploadError(null)
  }

  async function goNext() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save(4)
    router.push('/onboarding/4')
  }

  async function goBack() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await save()
    router.push('/onboarding/2')
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#9B8F72]">
          STEP 3
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#171F26]">
          Your vibe
        </h2>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Where I actually get work done
        </label>
        <SelectCard options={STUDY_SPOT_OPTIONS} selected={studySpot} onSelect={setStudySpot} />
        {studySpot === 'other' && (
          <input
            type="text"
            value={studySpotOther}
            onChange={(e) => setStudySpotOther(e.target.value)}
            placeholder="where do you actually go..."
            className="w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
          />
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Background noise while studying
        </label>
        <ChipMultiSelect
          options={NOISE_OPTIONS}
          selected={noise}
          onChange={setNoise}
          otherValue={noiseOther}
          onOtherChange={setNoiseOther}
          otherPlaceholder="what's actually playing..."
        />
        {noise.includes('other') && (
          <input
            type="text"
            value={spotifyUrl}
            onChange={(e) => setSpotifyUrl(e.target.value)}
            placeholder="drop a Spotify link if you've got one (optional)"
            className="w-full border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
          />
        )}
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Optimal study session length before I need a break
        </label>
        <SelectCard options={SESSION_LENGTH_OPTIONS} selected={sessionLength} onSelect={setSessionLength} />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Night owl or early bird
        </label>
        <LabeledSlider zones={NIGHT_OWL_ZONES} value={nightOwlScore} onChange={setNightOwlScore} />
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          How organised is your study setup
        </label>
        <SelectCard options={SETUP_OPTIONS} selected={setupOrganisation} onSelect={setSetupOrganisation} />
        <div>
          <label className="block text-sm text-[#9B8F72]">
            Wanna show the world your study corner? (optional)
          </label>

          {setupPhotoUrl ? (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={setupPhotoUrl}
                alt="Study corner"
                className="h-16 w-16 rounded-sm border border-[#D8CCAE] object-cover"
              />
              <button
                type="button"
                onClick={removePhoto}
                className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26]"
              >
                Remove
              </button>
            </div>
          ) : (
            <div className="mt-2">
              <label className="inline-block cursor-pointer rounded-sm border border-[#D8CCAE] px-4 py-2 text-sm text-[#6B6152] hover:border-[#9B8F72]">
                {uploadingPhoto ? 'Uploading...' : 'Choose a photo'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  disabled={uploadingPhoto}
                  className="hidden"
                />
              </label>
              {uploadError && (
                <p className="mt-2 text-sm text-[#C1432E]">Didn&apos;t go through: {uploadError}</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          How close to the deadline do you actually start
        </label>
        <LabeledSlider zones={DEADLINE_ZONES} value={deadlineScore} onChange={setDeadlineScore} />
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