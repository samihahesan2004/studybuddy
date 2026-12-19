import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { AvatarMenu } from './AvatarMenu'
import NotificationBell from '@/features/notifications/components/NotificationBell'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let avatarUrl: string | null = null
  let name: string | null = null
  let unreadCount = 0

  if (user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('avatar_url, name')
      .eq('id', user.id)
      .single()

    avatarUrl = profile?.avatar_url ?? null
    name = profile?.name ?? null

    const { count } = await supabase
      .from('notifications')
      .select('id', { count: 'exact', head: true })
      .is('read_at', null)
    unreadCount = count ?? 0
  }

  return (
    <nav className="border-b border-[#2A3440] bg-[#171F26] px-4 py-3 sm:px-6">
      <div className="mx-auto flex max-w-5xl items-center justify-between">
        <Link
          href="/"
          className="font-[family-name:var(--font-display,inherit)] text-lg font-bold text-[#EDEAE0]"
        >
          StudyBuddy
        </Link>

        {user ? (
          <div className="flex items-center gap-1 sm:gap-3">
            <Link
              href="/groups"
              className="hidden rounded-sm px-3 py-1.5 text-sm text-[#8FA0B3] hover:text-[#EDEAE0] md:block"
            >
              Browse groups
            </Link>
            <Link
              href="/groups/mine"
              className="hidden rounded-sm px-3 py-1.5 text-sm text-[#8FA0B3] hover:text-[#EDEAE0] md:block"
            >
              My groups
            </Link>
            <Link
              href="/groups/new"
              className="hidden rounded-sm bg-[#F4C744] px-3 py-1.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90 md:block"
            >
              + Create group
            </Link>

            <div className="mx-1 hidden h-6 w-px bg-[#2A3440] md:block" />

            <Link
              href="/messages"
              aria-label="Friends and messages"
              className="rounded-full p-2 text-[#8FA0B3] hover:bg-[#232D38] hover:text-[#EDEAE0]"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </Link>

            <NotificationBell initialCount={unreadCount} />

            <AvatarMenu avatarUrl={avatarUrl} name={name} />
          </div>
        ) : (
          <Link href="/login" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
            Log in
          </Link>
        )}
      </div>
    </nav>
  )
}