'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { updateProfile, completeOnboarding, uploadProfileImage } from '../api/actions'

const BIO_MAX_LENGTH = 300

type ShowYourselfStepProps = {
  initialBio?: string
  initialAvatarUrl?: string
}

export function ShowYourselfStep({
  initialBio = '',
  initialAvatarUrl = '',
}: ShowYourselfStepProps) {
  const [bio, setBio] = useState(initialBio)
  const [avatarUrl, setAvatarUrl] = useState(initialAvatarUrl)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const isSubmitting = useRef(false)

  const router = useRouter()

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    setUploadError(null)
    setUploadingPhoto(true)

    const formData = new FormData()
    formData.append('file', file)

    const result = await uploadProfileImage(formData, 'avatars')

    setUploadingPhoto(false)

    if (result.error) {
      setUploadError(result.error)
      return
    }

    if (result.url) {
      setAvatarUrl(result.url)
    }
  }

  function removePhoto() {
    setAvatarUrl('')
    setUploadError(null)
  }

  async function handleFinish() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    setSaveError(null)

    const saveResult = await updateProfile({
      bio_long: bio,
      avatar_url: avatarUrl,
    })

    if (saveResult.error) {
      isSubmitting.current = false
      setSaving(false)
      setSaveError(saveResult.error)
      return
    }

    const completeResult = await completeOnboarding()

    if (completeResult.error) {
      isSubmitting.current = false
      setSaving(false)
      setSaveError(completeResult.error)
      return
    }

    router.push('/dashboard')
  }

  async function handleBack() {
    if (isSubmitting.current) return
    isSubmitting.current = true
    setSaving(true)
    await updateProfile({ bio_long: bio, avatar_url: avatarUrl })
    router.push('/onboarding/4')
  }

  return (
    <div className="space-y-8">
      <div>
        <p className="font-[family-name:var(--font-display)] text-xs tracking-[0.2em] text-[#9B8F72]">
          STEP 5
        </p>
        <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold text-[#171F26]">
          Show yourself
        </h2>
        <p className="mt-2 text-base text-[#6B6152]">last one, we promise</p>
      </div>

      <div className="space-y-3">
        <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
          Photo <span className="text-[#9B8F72] font-normal">(optional)</span>
        </label>

        {avatarUrl ? (
          <div className="flex items-center gap-4">
            <img
              src={avatarUrl}
              alt="Profile"
              className="h-20 w-20 rounded-full border border-[#D8CCAE] object-cover"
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
          <div>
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

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="block text-sm font-medium tracking-wide text-[#6B6152]">
            Bio <span className="text-[#9B8F72] font-normal">(optional)</span>
          </label>
          <span className="text-xs text-[#9B8F72]">
            {bio.length}/{BIO_MAX_LENGTH}
          </span>
        </div>
        <textarea
          value={bio}
          onChange={(e) => setBio(e.target.value.slice(0, BIO_MAX_LENGTH))}
          rows={4}
          placeholder="one sentence. flex or confess, your call"
          className="w-full resize-none border-0 border-b border-[#D8CCAE] bg-transparent px-0.5 py-2.5 text-base text-[#171F26] outline-none focus:border-[#C1432E]"
        />
      </div>

      {saveError && (
        <p className="text-sm text-[#C1432E]">Didn&apos;t go through: {saveError}</p>
      )}

      <div className="flex items-center justify-between pt-3">
        <button
          type="button"
          onClick={handleBack}
          disabled={saving}
          className="text-sm text-[#6B6152] underline decoration-[#D8CCAE] underline-offset-4 hover:text-[#171F26] disabled:opacity-50"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleFinish}
          disabled={saving}
          className="rounded-sm bg-[#171F26] px-7 py-3.5 text-base font-medium tracking-wide text-[#F7F2E7] transition hover:bg-[#232D38] disabled:opacity-50"
        >
          {saving ? 'One sec...' : 'Finish'}
        </button>
      </div>
    </div>
  )
}