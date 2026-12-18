import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import GroupCard from '@/features/groups/components/GroupCard'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

type MyGroup = {
  id: string
  title: string
  course_code: string | null
  description: string | null
  location: string | null
  date_time: string | null
  max_members: number
  format: string | null
  requires_approval: boolean | null
  talking_level: number | null
  session_length: string | null
  group_vibe: string | null
}

export default async function MyGroupsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data, error } = await supabase
    .from('group_members')
    .select('groups(id, title, course_code, description, location, date_time, max_members, format, requires_approval, talking_level, session_length, group_vibe)')
    .eq('user_id', user.id)
    .eq('status', 'approved')

  if (error) {
    console.error('Failed to fetch my groups:', error.message)
  }

  const groups = (data ?? [])
    .map((row) => row.groups)
    .filter(Boolean) as unknown as MyGroup[]

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">
          STUDYBUDDY
        </p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
            My groups
          </h1>
          <Link
            href="/groups/new"
            className="rounded-sm bg-[#F4C744] px-4 py-2 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90"
          >
            + Create group
          </Link>
        </div>

        {groups.length === 0 ? (
          <p className="mt-10 text-[#8FA0B3]">
            You haven&apos;t joined any groups yet.{' '}
            <Link
              href="/groups"
              className="text-[#F4C744] underline decoration-[#F4C744]/40 underline-offset-4"
            >
              Browse groups
            </Link>
          </p>
        ) : (
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {groups.map((group) => (
              <GroupCard key={group.id} group={group} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
