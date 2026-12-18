import Link from 'next/link'
import { formatDateTime } from '@/lib/format'
import { TALKING_LEVELS, SESSION_LENGTHS, GROUP_VIBES, labelFor } from '@/lib/groupOptions'

type Group = {
  id: string
  title: string
  course_code: string | null
  description: string | null
  location: string | null
  date_time: string | null
  max_members: number
  format?: string | null
  requires_approval?: boolean | null
  talking_level?: number | null
  session_length?: string | null
  group_vibe?: string | null
}

export default function GroupCard({ group }: { group: Group }) {
  const isOnline = group.format === 'online'
  const tags = [
    isOnline ? 'Online' : 'In person',
    group.requires_approval ? 'Approval needed' : null,
    labelFor(GROUP_VIBES, group.group_vibe),
    labelFor(TALKING_LEVELS, group.talking_level),
    labelFor(SESSION_LENGTHS, group.session_length),
  ].filter(Boolean) as string[]

  return (
    <Link
      href={`/groups/${group.id}`}
      className="block rounded-sm border border-[#2A3440] bg-[#1D2733] p-5 transition hover:border-[#F4C744]"
    >
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-[family-name:var(--font-display)] text-base font-bold text-[#EDEAE0]">
          {group.title}
        </h3>
        {group.course_code && (
          <span className="shrink-0 rounded-sm bg-[#F4C744]/10 px-2 py-0.5 text-xs text-[#F4C744]">
            {group.course_code}
          </span>
        )}
      </div>
      {group.description && (
        <p className="mt-2 text-sm text-[#8FA0B3]">{group.description}</p>
      )}
      <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#8FA0B3]">
        {!isOnline && group.location && <span>{group.location}</span>}
        {group.date_time && <span>{formatDateTime(group.date_time)}</span>}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-[#2A3440] px-2.5 py-0.5 text-xs text-[#8FA0B3]"
          >
            {tag}
          </span>
        ))}
      </div>
    </Link>
  )
}
