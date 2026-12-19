import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { Space_Mono, Manrope } from 'next/font/google'
import { createClient } from '@/lib/supabase/server'
import FriendsSidebar from '@/features/friends/components/FriendsSidebar'
import ChatWindow from '@/features/friends/components/ChatWindow'
import FriendButton from '@/features/friends/components/FriendButton'
import { getMessages, type Friendship } from '@/features/friends/api/actions'

const display = Space_Mono({ subsets: ['latin'], weight: ['400', '700'], variable: '--font-display' })
const body = Manrope({ subsets: ['latin'], variable: '--font-body' })

export default async function ChatPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: friendship } = await supabase
    .from('friendships')
    .select('id, requester_id, addressee_id, status')
    .eq('id', id)
    .maybeSingle()

  if (!friendship || friendship.status !== 'accepted') notFound()

  const otherId = friendship.requester_id === user.id ? friendship.addressee_id : friendship.requester_id
  const { data: other } = await supabase
    .from('profile_cards')
    .select('id, name')
    .eq('id', otherId)
    .single()

  const messages = await getMessages(id)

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
        <h1 className="mt-3 font-[family-name:var(--font-display)] text-4xl font-bold text-[#EDEAE0]">Friends</h1>
        <div className="mt-8 grid rounded-sm border border-[#2A3440] bg-[#171F26] md:h-[600px] md:grid-cols-[280px_1fr]">
          <div className="hidden md:block md:overflow-y-auto">
            <FriendsSidebar userId={user.id} activeId={id} />
          </div>
          <div className="flex h-[calc(100dvh-240px)] min-h-[420px] flex-col md:h-full">
            <Link
              href="/messages"
              className="border-b border-[#2A3440] px-5 py-3 text-sm text-[#8FA0B3] hover:text-[#EDEAE0] md:hidden"
            >
              ← All friends
            </Link>
            <div className="flex items-center justify-between gap-4 border-b border-[#2A3440] px-5 py-4">
              <Link
                href={`/people/${otherId}`}
                className="font-[family-name:var(--font-display)] font-bold text-[#EDEAE0] hover:text-[#F4C744]"
              >
                {other?.name ?? 'Friend'}
              </Link>
              <FriendButton
                otherId={otherId}
                otherName={other?.name ?? 'Friend'}
                friendship={friendship as Friendship}
                currentUserId={user.id}
              />
            </div>
            <div className="min-h-0 flex-1">
              <ChatWindow friendshipId={id} currentUserId={user.id} initialMessages={messages} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
