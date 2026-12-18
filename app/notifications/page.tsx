import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

type Row = {
  id: string
  type: string
  group_id: string | null
  actor_id: string | null
  friendship_id: string | null
  read_at: string | null
  created_at: string
}

function when(value: string) {
  return new Date(value).toLocaleString('en-AU', {
    timeZone: 'Australia/Sydney',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

function describe(row: Row, actor: string, group: string): { text: string; href: string } {
  const groupHref = row.group_id ? `/groups/${row.group_id}` : '/groups'
  switch (row.type) {
    case 'join_request':
      return { text: `${actor} asked to join ${group}`, href: groupHref }
    case 'member_joined':
      return { text: `${actor} joined ${group}`, href: groupHref }
    case 'member_left':
      return { text: `${actor} left ${group}`, href: groupHref }
    case 'member_removed':
      return { text: `You were removed from ${group}`, href: '/groups' }
    case 'group_full':
      return { text: `${group} is now full`, href: groupHref }
    case 'request_accepted':
      return { text: `You're in. ${actor} accepted your request to join ${group}`, href: groupHref }
    case 'request_declined':
      return { text: `Your request to join ${group} wasn't accepted`, href: groupHref }
    case 'friend_request':
      return { text: `${actor} sent you a friend request`, href: '/messages' }
    case 'friend_accepted':
      return {
        text: `${actor} accepted your friend request`,
        href: row.friendship_id ? `/messages/${row.friendship_id}` : `/people/${row.actor_id}`,
      }
    case 'new_twin':
      return { text: `New twin found: ${actor}`, href: `/people/${row.actor_id}` }
    case 'new_message':
      return {
        text: `${actor} sent you a message`,
        href: row.friendship_id ? `/messages/${row.friendship_id}` : '/messages',
      }
    default:
      return { text: 'Something happened', href: '/dashboard' }
  }
}

export default async function NotificationsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data } = await supabase
    .from('notifications')
    .select('id, type, group_id, actor_id, friendship_id, read_at, created_at')
    .order('created_at', { ascending: false })
    .limit(60)

  const rows = (data ?? []) as Row[]

  const actorIds = Array.from(new Set(rows.map((r) => r.actor_id).filter(Boolean))) as string[]
  const groupIds = Array.from(new Set(rows.map((r) => r.group_id).filter(Boolean))) as string[]

  const [{ data: actors }, { data: groups }] = await Promise.all([
    actorIds.length
      ? supabase.from('profile_cards').select('id, name').in('id', actorIds)
      : Promise.resolve({ data: [] as { id: string; name: string }[] }),
    groupIds.length
      ? supabase.from('groups').select('id, title').in('id', groupIds)
      : Promise.resolve({ data: [] as { id: string; title: string }[] }),
  ])

  const actorName = new Map((actors ?? []).map((a) => [a.id, a.name]))
  const groupTitle = new Map((groups ?? []).map((g) => [g.id, g.title]))

  if (rows.some((r) => !r.read_at)) {
    await supabase
      .from('notifications')
      .update({ read_at: new Date().toISOString() })
      .is('read_at', null)
  }

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-2xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">STUDYBUDDY</p>
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
          Notifications
        </h1>

        {rows.length === 0 ? (
          <p className="mt-10 text-[#8FA0B3]">Nothing yet. We&apos;ll tell you when something happens.</p>
        ) : (
          <ul className="mt-10 space-y-2">
            {rows.map((row) => {
              const { text, href } = describe(
                row,
                (row.actor_id && actorName.get(row.actor_id)) || 'Someone',
                (row.group_id && groupTitle.get(row.group_id)) || 'a group'
              )
              const unread = !row.read_at
              return (
                <li key={row.id}>
                  <Link
                    href={href}
                    className={`flex items-start justify-between gap-4 rounded-sm border p-4 transition hover:border-[#F4C744] ${
                      unread ? 'border-[#F4C744]/50 bg-[#1D2733]' : 'border-[#2A3440] bg-[#171F26]'
                    }`}
                  >
                    <span className="flex items-start gap-3">
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                          unread ? 'bg-[#F4C744]' : 'bg-transparent'
                        }`}
                      />
                      <span className={unread ? 'text-[#EDEAE0]' : 'text-[#8FA0B3]'}>{text}</span>
                    </span>
                    <span className="shrink-0 text-xs text-[#5E6B7B]">{when(row.created_at)}</span>
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
