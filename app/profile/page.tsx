import { redirect } from 'next/navigation'
import { getProfile } from '@/features/profile/api/actions'
import { ProfileView } from '@/features/profile/components/ProfileView'
import PrivacyToggle from '@/features/profile/components/PrivacyToggle'
import { createClient } from '@/lib/supabase/server'

export default async function ProfilePage() {
  const { data: profile, error } = await getProfile()

  if (error || !profile) {
    redirect('/login')
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: privacy } = user
    ? await supabase.from('profiles').select('is_private').eq('id', user.id).single()
    : { data: null }

  return (
    <main className="mx-auto max-w-3xl px-6 py-12">
      <PrivacyToggle initialPrivate={!!privacy?.is_private} />
      <ProfileView profile={profile} />
    </main>
  )
}
