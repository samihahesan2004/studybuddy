import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import { getBlockedIds } from '@/features/friends/api/blocks'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

export default async function FindPeoplePage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; by?: string }>
}) {
  const { q, by } = await searchParams
  const query = (q ?? '').trim().slice(0, 60)
  const byCourse = by === 'course'

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data }, { data: mine }] = await Promise.all([
    query
      ? byCourse
        ? supabase
            .from('profile_cards')
            .select('id, name, avatar_url, degree, major, year_number, courses')
            .contains('courses', [query.toUpperCase().replace(/\s+/g, '')])
            .neq('id', user.id)
            .order('name')
            .limit(30)
        : supabase
            .from('profile_cards')
            .select('id, name, avatar_url, degree, major, year_number, courses')
            .ilike('name', `%${query.replace(/[%_]/g, '')}%`)
            .neq('id', user.id)
            .order('name')
            .limit(30)
      : Promise.resolve({ data: [] }),
    supabase.from('profiles').select('courses').eq('id', user.id).single(),
  ])

  const myCourses = ((mine?.courses ?? []) as string[]).slice(0, 8)
  const blockedIds = await getBlockedIds()
  const results = (data ?? []).filter((p) => !blockedIds.includes(p.id))

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-2xl">
        <Link href="/messages" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
          &larr; Friends
        </Link>
        <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
          Find people
        </h1>
        <p className="mt-2 text-[#8FA0B3]">Look someone up by name, or find people taking the same course.</p>

        <div className="mt-8 flex gap-2">
          {[
            { label: 'Name', value: 'name' },
            { label: 'Course', value: 'course' },
          ].map((tab) => {
            const active = (tab.value === 'course') === byCourse
            return (
              <Link
                key={tab.value}
                href={`/people?by=${tab.value}`}
                className={`rounded-full border px-4 py-1.5 text-sm transition ${
                  active
                    ? 'border-[#F4C744] bg-[#F4C744]/10 text-[#F4C744]'
                    : 'border-[#2A3440] text-[#8FA0B3] hover:border-[#8FA0B3]'
                }`}
              >
                {tab.label}
              </Link>
            )
          })}
        </div>

        <form action="/people" className="mt-4 flex gap-3">
          <input type="hidden" name="by" value={byCourse ? 'course' : 'name'} />
          <input
            name="q"
            defaultValue={query}
            placeholder={byCourse ? 'Course code, e.g. COMP3900' : 'Search by name'}
            className="w-full rounded-sm border border-[#2A3440] bg-[#1D2733] px-3 py-2.5 text-[#EDEAE0] placeholder:text-[#5E6B7B] outline-none focus:border-[#F4C744]"
          />
          <button
            type="submit"
            className="rounded-sm bg-[#F4C744] px-5 py-2.5 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90"
          >
            Search
          </button>
        </form>

        {byCourse && myCourses.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm text-[#8FA0B3]">Your courses:</span>
            {myCourses.map((c) => (
              <Link
                key={c}
                href={`/people?by=course&q=${encodeURIComponent(c)}`}
                className="rounded-sm bg-[#F4C744]/10 px-2.5 py-1 text-sm text-[#F4C744] hover:bg-[#F4C744]/20"
              >
                {c}
              </Link>
            ))}
          </div>
        )}

        <Link href="/people/blocked" className="mt-6 inline-block text-sm text-[#8FA0B3] underline decoration-[#2A3440] underline-offset-4 hover:text-[#EDEAE0]">
          Blocked people
        </Link>

        {query && results.length === 0 && (
          <p className="mt-8 text-[#8FA0B3]">No one found.</p>
        )}

        {results.length > 0 && (
          <ul className="mt-8 space-y-2">
            {results.map((p) => {
              const detail = [p.degree, p.major, p.year_number ? `Year ${p.year_number}` : null]
                .filter(Boolean)
                .join(' · ')
              return (
                <li key={p.id}>
                  <Link
                    href={`/people/${p.id}`}
                    className="flex items-center gap-4 rounded-sm border border-[#2A3440] bg-[#1D2733] p-4 hover:border-[#F4C744]"
                  >
                    {p.avatar_url ? (
                      <img src={p.avatar_url} alt="" className="h-12 w-12 shrink-0 rounded-full border border-[#2A3440] object-cover" />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2A3440] bg-[#232D38] text-[#EDEAE0]">
                        {p.name.charAt(0).toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-[#EDEAE0]">{p.name}</p>
                      {detail && <p className="truncate text-sm text-[#8FA0B3]">{detail}</p>}
                      {Array.isArray(p.courses) && p.courses.length > 0 && (
                        <p className="mt-1 truncate text-xs text-[#F4C744]">
                          {(p.courses as string[]).slice(0, 5).join(' · ')}
                        </p>
                      )}
                    </div>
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
