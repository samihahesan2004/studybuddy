'use server'

import { createClient } from '@/lib/supabase/server'

export async function getProfile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single()

  if (error) return { error: error.message }
  return { data }
}

export async function updateProfile(fields: Record<string, unknown>) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const { error } = await supabase
    .from('profiles')
    .update(fields)
    .eq('id', user.id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function updateOnboardingStep(step: number) {
  return updateProfile({ onboarding_step: step })
}

export async function completeOnboarding() {
  return updateProfile({ onboarding_completed: true })
}


export async function uploadProfileImage(formData: FormData, folder: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'Not authenticated' }

  const file = formData.get('file') as File | null
  if (!file || file.size === 0) return { error: 'No file provided' }

  const ext = file.name.split('.').pop()
  const path = `${folder}/${user.id}-${Date.now()}.${ext}`

  const { error: uploadError } = await supabase.storage
    .from('profile-media')
    .upload(path, file, { upsert: true })

  if (uploadError) return { error: uploadError.message }

  const { data } = supabase.storage.from('profile-media').getPublicUrl(path)

  return { url: data.publicUrl }
}