import Link from 'next/link'
import { redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import FriendsSidebar from '@/features/friends/components/FriendsSidebar'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

export default async function FriendsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  return (
    <div
      className={`${display.variable} ${body.variable} font-[family-name:var(--font-body)] min-h-[calc(100vh-65px)] bg-[#171F26] px-6 py-10 lg:px-16`}
      style={{
        backgroundImage:
          'repeating-linear-gradient(0deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px), repeating-linear-gradient(90deg, rgba(237,234,224,0.045) 0px, rgba(237,234,224,0.045) 1px, transparent 1px, transparent 42px)',
      }}
    >
      <div className="mx-auto max-w-5xl">
        <p className="font-[family-name:var(--font-display)] text-sm tracking-[0.2em] text-[#F4C744]">STUDYBUDDY</p>
        <div className="mt-3 flex items-center justify-between gap-4">
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">Friends</h1>
          <Link
            href="/people"
            className="rounded-sm bg-[#F4C744] px-4 py-2 text-sm font-medium text-[#171F26] hover:bg-[#F4C744]/90"
          >
            Find people
          </Link>
        </div>
        <div className="mt-8 grid min-h-[480px] rounded-sm border border-[#2A3440] bg-[#171F26] md:grid-cols-[280px_1fr]">
          <FriendsSidebar userId={user.id} />
          <div className="hidden items-center justify-center p-8 text-[#8FA0B3] md:flex">
            Pick a friend to start chatting.
          </div>
        </div>
      </div>
    </div>
  )
}
