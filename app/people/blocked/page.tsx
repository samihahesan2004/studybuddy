import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import UnblockButton from '@/features/friends/components/UnblockButton'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

export default async function BlockedPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: blocks } = await supabase
    .from('blocks')
    .select('blocked_id')
    .eq('blocker_id', user.id)
    .order('created_at', { ascending: false })

  const ids = (blocks ?? []).map((b) => b.blocked_id as string)
  const { data: cards } = ids.length
    ? await supabase.from('profile_cards').select('id, name, avatar_url').in('id', ids)
    : { data: [] }
  const people = (cards ?? []) as { id: string; name: string; avatar_url: string | null }[]

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-16 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-2xl">
        <Link href="/people" className="text-sm text-[#8FA0B3] hover:text-[#EDEAE0]">
          &larr; Find people
        </Link>
        <h1 className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">
          Blocked people
        </h1>

        {people.length === 0 ? (
          <p className="mt-6 text-[#8FA0B3]">You haven&apos;t blocked anyone.</p>
        ) : (
          <ul className="mt-8 space-y-2">
            {people.map((p) => (
              <li
                key={p.id}
                className="flex items-center gap-4 rounded-sm border border-[#2A3440] bg-[#1D2733] p-4"
              >
                {p.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.avatar_url} alt="" className="h-12 w-12 shrink-0 rounded-full border border-[#2A3440] object-cover" />
                ) : (
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2A3440] bg-[#232D38] text-[#EDEAE0]">
                    {p.name.charAt(0).toUpperCase() || '?'}
                  </div>
                )}
                <p className="min-w-0 flex-1 truncate text-[#EDEAE0]">{p.name}</p>
                <UnblockButton userId={p.id} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
