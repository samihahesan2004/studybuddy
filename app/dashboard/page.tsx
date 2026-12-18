import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import GroupCard from '@/features/groups/components/GroupCard'
import { TwinSection, CourseMatesSection, type TwinRow } from '@/features/people/components/PeopleSections'
import { sameCourse, type MatchProfile } from '@/lib/similarity'
import { getBlockedIds } from '@/features/friends/api/blocks'
import type { Friendship } from '@/features/friends/api/actions'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

type DashGroup = {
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

const groupColumns = 'id, title, course_code, description, location, date_time, max_members, format, requires_approval, talking_level, session_length, group_vibe'

const matchColumns =
  'id, avatar_url, degree, major, year_number, study_partner_needs, talking_while_studying, study_spot, study_noise, session_length, night_owl_score, setup_organisation, deadline_start_score'

function isUpcoming(group: DashGroup) {
  return !group.date_time || new Date(group.date_time).getTime() >= Date.now()
}

function byDate(a: DashGroup, b: DashGroup) {
  if (!a.date_time) return 1
  if (!b.date_time) return -1
  return new Date(a.date_time).getTime() - new Date(b.date_time).getTime()
}

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select(matchColumns + ', name, courses')
    .eq('id', user.id)
    .single()

  const basics = profile as unknown as { name?: string; courses?: string[] | null } | null
  const firstName = basics?.name?.split(' ')[0] ?? 'there'
  const courses = (basics?.courses ?? []).map((c) => c.toUpperCase())

  const { data: others } = await supabase
    .from('profiles')
    .select(matchColumns + ', name, courses')
    .neq('id', user.id)
    .eq('onboarding_completed', true)
    .limit(300)

  const me = profile as unknown as MatchProfile | null
  const blockedIds = await getBlockedIds()
  const pool = ((others ?? []) as unknown as (MatchProfile & { id: string })[]).filter(
    (o) => !blockedIds.includes(o.id)
  ) as MatchProfile[]
  const { data: twinRows } = await supabase.rpc('current_twin')
  const twin = ((twinRows ?? [])[0] ?? null) as TwinRow | null

  const { data: friendRows } = twin
    ? await supabase.from('friendships').select('id, requester_id, addressee_id, status')
    : { data: [] }
  const friendship =
    twin
      ? (((friendRows ?? []) as Friendship[]).find(
          (f) => f.requester_id === twin.id || f.addressee_id === twin.id
        ) ?? null)
      : null

  const courseMates = me ? sameCourse(me, pool, 6) : []

  const { data: memberships } = await supabase
    .from('group_members')
    .select(`groups(${groupColumns})`)
    .eq('user_id', user.id)
    .eq('status', 'approved')

  const joined = (memberships ?? [])
    .map((row) => row.groups)
    .filter(Boolean) as unknown as DashGroup[]

  const { data: pendingRows } = await supabase
    .from('group_members')
    .select('group_id, groups!inner(id, title, created_by)')
    .eq('status', 'pending')
    .eq('groups.created_by', user.id)

  const requestCounts = new Map<string, { id: string; title: string; count: number }>()
  for (const row of (pendingRows ?? []) as unknown as {
    group_id: string
    groups: { id: string; title: string }
  }[]) {
    const entry = requestCounts.get(row.group_id) ?? {
      id: row.groups.id,
      title: row.groups.title,
      count: 0,
    }
    entry.count += 1
    requestCounts.set(row.group_id, entry)
  }
  const requests = Array.from(requestCounts.values())

  const yourGroups = joined.filter(isUpcoming).sort(byDate).slice(0, 4)
  const joinedIds = new Set(joined.map((g) => g.id))

  const { data: allGroups } = await supabase
    .from('groups')
    .select(groupColumns)
    .order('created_at', { ascending: false })
    .limit(40)

  const candidates = ((allGroups ?? []) as DashGroup[]).filter(
    (g) => !joinedIds.has(g.id) && isUpcoming(g)
  )
  const matched = candidates.filter(
    (g) => g.course_code && courses.includes(g.course_code.toUpperCase())
  )
  const suggested = matched.slice(0, 4)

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
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
          Hey {firstName}.
        </h1>
        <p className="mt-2 text-lg text-[#8FA0B3]">Here&apos;s what&apos;s going on.</p>

        {requests.length > 0 && (
          <div className="mt-12">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#EDEAE0]">
              Join requests
            </h2>
            <ul className="mt-4 space-y-2">
              {requests.map((r) => (
                <li key={r.id}>
                  <Link
                    href={`/groups/${r.id}`}
                    className="flex items-center justify-between rounded-sm border border-[#2A3440] bg-[#1D2733] px-4 py-3 hover:border-[#F4C744]"
                  >
                    <span className="text-[#EDEAE0]">{r.title}</span>
                    <span className="text-sm text-[#F4C744]">
                      {r.count} waiting
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-12">
          <div className="flex items-center justify-between">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#EDEAE0]">
              Upcoming groups
            </h2>
            {yourGroups.length > 0 && (
              <Link href="/groups/mine" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
                See all
              </Link>
            )}
          </div>

          {yourGroups.length === 0 ? (
            <p className="mt-4 text-[#8FA0B3]">
              No upcoming groups yet.{' '}
              <Link
                href="/groups"
                className="text-[#F4C744] underline decoration-[#F4C744]/40 underline-offset-4"
              >
                Browse groups
              </Link>
            </p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {yourGroups.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          )}
        </div>

        <TwinSection twin={twin} friendship={friendship} currentUserId={user.id} />

        {suggested.length > 0 && (
          <div className="mt-12">
            <div className="flex items-center justify-between">
              <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#EDEAE0]">
                Groups for your courses
              </h2>
              <Link href="/groups" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
                Browse all
              </Link>
            </div>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {suggested.map((group) => (
                <GroupCard key={group.id} group={group} />
              ))}
            </div>
          </div>
        )}

        <CourseMatesSection people={courseMates} />
      </div>
    </div>
  )
}
