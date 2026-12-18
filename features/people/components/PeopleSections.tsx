import Link from 'next/link'
import type { MatchProfile } from '@/lib/similarity'
import FindTwinButton from '@/features/people/components/FindTwinButton'
import FriendButton from '@/features/friends/components/FriendButton'
import type { Friendship } from '@/features/friends/api/actions'

const display = 'font-[family-name:var(--font-display)]'

function Avatar({ p, size }: { p: MatchProfile; size: string }) {
  return p.avatar_url ? (
    <img src={p.avatar_url} alt="" className={`${size} shrink-0 rounded-full border-2 border-[#F4C744] object-cover`} />
  ) : (
    <div
      className={`${size} flex shrink-0 items-center justify-center rounded-full border-2 border-[#F4C744] bg-[#232D38] text-[#EDEAE0]`}
    >
      {p.name.charAt(0).toUpperCase() || '?'}
    </div>
  )
}

function detail(p: MatchProfile) {
  return [p.degree, p.major, p.year_number ? `Year ${p.year_number}` : null].filter(Boolean).join(' · ')
}

export type TwinRow = {
  id: string
  name: string
  avatar_url: string | null
  is_private: boolean
  score: number
  degree: string | null
  major: string | null
  year_number: number | null
  reasons: string[] | null
}

function TwinAvatar({ t, size }: { t: TwinRow; size: string }) {
  return t.avatar_url ? (
    <img src={t.avatar_url} alt="" className={`${size} shrink-0 rounded-full border-2 border-[#F4C744] object-cover`} />
  ) : (
    <div className={`${size} flex shrink-0 items-center justify-center rounded-full border-2 border-[#F4C744] bg-[#232D38] text-[#EDEAE0]`}>
      {t.name.charAt(0).toUpperCase() || '?'}
    </div>
  )
}

export function TwinSection({
  twin,
  friendship,
  currentUserId,
}: {
  twin: TwinRow | null
  friendship: Friendship | null
  currentUserId: string
}) {
  if (!twin) {
    return (
      <div className="mt-12">
        <h2 className={`${display} text-xl font-bold text-[#EDEAE0]`}>Your study twin</h2>
        <div className="mt-4 rounded-sm border border-[#2A3440] bg-[#1D2733] p-6">
          <p className="text-[#EDEAE0]">Find the person whose study style is closest to yours.</p>
          <p className="mt-1 text-sm text-[#8FA0B3]">
            You get one search a day, and only matches of 50% or higher show up.
          </p>
          <div className="mt-4">
            <FindTwinButton />
          </div>
        </div>
      </div>
    )
  }

  const info = [twin.degree, twin.major, twin.year_number ? `Year ${twin.year_number}` : null]
    .filter(Boolean)
    .join(' · ')

  return (
    <div className="mt-12">
      <h2 className={`${display} text-xl font-bold text-[#EDEAE0]`}>Your study twin</h2>

      <div className="mt-4 rounded-sm border border-[#F4C744]/50 bg-[#1D2733] p-6">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Link href={`/people/${twin.id}`}>
            <TwinAvatar t={twin} size="h-20 w-20 text-2xl" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/people/${twin.id}`}
              className={`${display} text-lg font-bold text-[#EDEAE0] hover:text-[#F4C744]`}
            >
              {twin.name}
            </Link>
            {info && <p className="text-sm text-[#8FA0B3]">{info}</p>}
            {twin.is_private ? (
              <p className="mt-2 text-sm text-[#8FA0B3]">
                Based on your study personalities, we think you two would match.
              </p>
            ) : (
              twin.reasons &&
              twin.reasons.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {twin.reasons.map((r) => (
                    <span key={r} className="rounded-full border border-[#2A3440] bg-[#171F26] px-3 py-1 text-xs text-[#EDEAE0]">
                      {r}
                    </span>
                  ))}
                </div>
              )
            )}
          </div>
          <div className="text-left sm:text-right">
            <p className={`${display} text-4xl font-bold text-[#F4C744]`}>{twin.score}%</p>
            <p className="text-xs text-[#8FA0B3]">match</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#2A3440] pt-4">
          <FriendButton
            otherId={twin.id}
            otherName={twin.name}
            friendship={friendship}
            currentUserId={currentUserId}
          />
          <p className="text-xs text-[#5E6B7B]">Come back tomorrow to find another twin.</p>
        </div>
      </div>
    </div>
  )
}

export function CourseMatesSection({
  people,
}: {
  people: { profile: MatchProfile; shared: string[] }[]
}) {
  if (people.length === 0) return null

  return (
    <div className="mt-12">
      <div className="flex items-center justify-between">
        <h2 className={`${display} text-xl font-bold text-[#EDEAE0]`}>In your courses</h2>
        <Link href="/people?by=course" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
          Search by course
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {people.map(({ profile, shared }) => (
          <Link
            key={profile.id}
            href={`/people/${profile.id}`}
            className="flex items-center gap-3 rounded-sm border border-[#2A3440] bg-[#1D2733] p-4 transition hover:border-[#F4C744]"
          >
            <Avatar p={profile} size="h-11 w-11" />
            <div className="min-w-0">
              <p className="truncate text-[#EDEAE0]">{profile.name}</p>
              <p className="truncate text-xs text-[#F4C744]">{shared.slice(0, 4).join(' · ')}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}
