import Link from 'next/link'
import { Space_Mono, Manrope } from 'next/font/google'
import { getGroups } from '@/features/groups/api/actions'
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

export default async function GroupsPage() {
  const groups = await getGroups()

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
            Study groups
          </h1>
          <Link
            href="/groups/new"
            className="rounded-sm bg-[#F4C744] px-4 py-2 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90"
          >
            + Create group
          </Link>
        </div>
        <p className="mt-2 text-lg text-[#8FA0B3]">Find a group for your course.</p>

        {groups.length === 0 ? (
          <p className="mt-10 text-[#8FA0B3]">No groups yet. Be the first to create one.</p>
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
