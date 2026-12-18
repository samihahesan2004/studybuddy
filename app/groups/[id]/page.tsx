import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import { getGroup } from '@/features/groups/api/actions'
import {
  getGroupMembers,
  getPendingRequests,
  getMyMembershipStatus,
  getMeetingLink,
} from '@/features/groups/api/membership'
import JoinButton from '@/features/groups/components/JoinButton'
import RequestActions from '@/features/groups/components/RequestActions'
import RemoveMemberButton from '@/features/groups/components/RemoveMemberButton'
import { formatDateTime } from '@/lib/format'
import { TALKING_LEVELS, SESSION_LENGTHS, GROUP_VIBES, labelFor } from '@/lib/groupOptions'

const display = Space_Mono({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-display',
})

const body = Manrope({
  subsets: ['latin'],
  variable: '--font-body',
})

function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-t border-[#2A3440] py-4 sm:grid-cols-[200px_1fr] sm:gap-8">
      <p className="text-sm text-[#8FA0B3]">{label}</p>
      <div className="text-[#EDEAE0]">{children}</div>
    </div>
  )
}

export default async function GroupDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const group = await getGroup(id)

  if (!group) {
    notFound()
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const isCreator = !!user && group.created_by === user.id
  const isOnline = group.format === 'online'

  const [members, status, requests, link] = await Promise.all([
    getGroupMembers(id),
    getMyMembershipStatus(id),
    isCreator ? getPendingRequests(id) : Promise.resolve([]),
    isOnline ? getMeetingLink(id) : Promise.resolve(null),
  ])

  const isFull = members.length >= group.max_members
  const talking = labelFor(TALKING_LEVELS, group.talking_level)
  const session = labelFor(SESSION_LENGTHS, group.session_length)
  const vibe = labelFor(GROUP_VIBES, group.group_vibe)

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-3xl">
        <Link href="/groups" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
          &larr; All groups
        </Link>

        <div className="mt-6 flex items-start justify-between gap-4">
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
            {group.title}
          </h1>
          {group.course_code && (
            <span className="shrink-0 rounded-sm bg-[#F4C744]/10 px-2.5 py-1 text-sm text-[#F4C744]">
              {group.course_code}
            </span>
          )}
        </div>

        {group.description && (
          <p className="mt-4 text-lg text-[#8FA0B3]">{group.description}</p>
        )}

        <div className="mt-8">
          {group.date_time && <Detail label="When">{formatDateTime(group.date_time)}</Detail>}

          <Detail label={isOnline ? 'Where' : 'Address'}>
            {isOnline ? 'Online' : group.location}
          </Detail>

          {isOnline && (
            <Detail label="Meeting link">
              {link && link.startsWith('https://') ? (
                <a
                  href={link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="break-all text-[#F4C744] underline decoration-[#F4C744]/40 underline-offset-4"
                >
                  {link}
                </a>
              ) : (
                <span className="text-[#8FA0B3]">Shared once you&apos;ve joined.</span>
              )}
            </Detail>
          )}

          <Detail label="People">
            {members.length} of {group.max_members}
            {isFull && <span className="ml-2 text-sm text-[#8FA0B3]">(full)</span>}
          </Detail>

          <Detail label="How to join">
            {group.requires_approval
              ? 'The organiser approves each person.'
              : 'Anyone can join instantly.'}
          </Detail>

          {talking && <Detail label="Talking">{talking}</Detail>}
          {session && <Detail label="Session length">{session}</Detail>}
          {vibe && <Detail label="Group vibe">{vibe}</Detail>}
        </div>

        <div className="border-t border-[#2A3440] pt-6">
          <JoinButton
            groupId={group.id}
            requiresApproval={!!group.requires_approval}
            status={status}
            isCreator={isCreator}
            isFull={isFull}
          />
        </div>

        {isCreator && (
          <div className="mt-12">
            <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#EDEAE0]">
              Join requests
            </h2>
            {requests.length === 0 ? (
              <p className="mt-4 text-[#8FA0B3]">No requests waiting.</p>
            ) : (
              <ul className="mt-4 space-y-3">
                {requests.map((r) => {
                  const profile = r.profiles as unknown as {
                    name: string
                    degree: string | null
                    major: string | null
                  } | null
                  const detail = [profile?.degree, profile?.major].filter(Boolean).join(' · ')
                  return (
                    <li
                      key={r.user_id}
                      className="flex items-start justify-between gap-4 rounded-sm border border-[#2A3440] bg-[#1D2733] p-4"
                    >
                      <div>
                        <Link href={`/people/${r.user_id}`} className="text-[#EDEAE0] hover:text-[#F4C744]">
                          {profile?.name ?? 'Unknown'}
                        </Link>
                        {detail && <p className="text-sm text-[#8FA0B3]">{detail}</p>}
                        {r.message && <p className="mt-2 text-sm text-[#EDEAE0]">&ldquo;{r.message}&rdquo;</p>}
                      </div>
                      <RequestActions groupId={group.id} userId={r.user_id} />
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        )}

        <div className="mt-12">
          <h2 className="font-[family-name:var(--font-display)] text-xl font-bold text-[#EDEAE0]">
            Members
          </h2>
          <ul className="mt-4 space-y-2">
            {members.map((m) => {
              const name = (m.profiles as unknown as { name: string } | null)?.name ?? 'Unknown'
              return (
                <li key={m.user_id} className="flex items-center justify-between gap-4 text-[#EDEAE0]">
                  <span>
                    <Link
                      href={m.user_id === user?.id ? '/profile' : `/people/${m.user_id}`}
                      className="hover:text-[#F4C744]"
                    >
                      {name}
                    </Link>
                    {m.user_id === group.created_by && (
                      <span className="ml-2 text-xs text-[#F4C744]">Organiser</span>
                    )}
                  </span>
                  {isCreator && m.user_id !== group.created_by && (
                    <RemoveMemberButton groupId={group.id} userId={m.user_id} name={name} />
                  )}
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </div>
  )
}
