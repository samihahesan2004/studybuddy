import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import FriendButton from './FriendButton'

type Person = { id: string; name: string; avatar_url: string | null }

function Avatar({ person }: { person: Person }) {
  return person.avatar_url ? (
    <img src={person.avatar_url} alt="" className="h-9 w-9 shrink-0 rounded-full border border-[#2A3440] object-cover" />
  ) : (
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2A3440] bg-[#232D38] text-sm text-[#EDEAE0]">
      {person.name.charAt(0).toUpperCase() || '?'}
    </div>
  )
}

export default async function FriendsSidebar({
  userId,
  activeId,
}: {
  userId: string
  activeId?: string
}) {
  const supabase = await createClient()

  const { data: rows } = await supabase
    .from('friendships')
    .select('id, requester_id, addressee_id, status')
    .order('created_at', { ascending: false })

  const friendships = rows ?? []
  const otherIds = friendships.map((f) =>
    f.requester_id === userId ? f.addressee_id : f.requester_id
  )

  const { data: profiles } = otherIds.length
    ? await supabase.from('profile_cards').select('id, name, avatar_url').in('id', otherIds)
    : { data: [] as Person[] }
  const byId = new Map((profiles ?? []).map((p) => [p.id, p as Person]))

  const { data: unread } = await supabase
    .from('messages')
    .select('friendship_id')
    .is('read_at', null)
    .neq('sender_id', userId)
  const unreadByChat = new Map<string, number>()
  for (const m of unread ?? []) {
    unreadByChat.set(m.friendship_id, (unreadByChat.get(m.friendship_id) ?? 0) + 1)
  }

  const incoming = friendships.filter((f) => f.status === 'pending' && f.addressee_id === userId)
  const sent = friendships.filter((f) => f.status === 'pending' && f.requester_id === userId)
  const friends = friendships.filter((f) => f.status === 'accepted')

  const heading = 'font-[family-name:var(--font-display)] text-sm font-bold text-[#EDEAE0]'

  return (
    <aside className="space-y-8 overflow-y-auto border-b border-[#2A3440] p-5 md:border-b-0 md:border-r">
      {incoming.length > 0 && (
        <div>
          <h2 className={heading}>Friend requests</h2>
          <ul className="mt-3 space-y-4">
            {incoming.map((f) => {
              const p = byId.get(f.requester_id)
              if (!p) return null
              return (
                <li key={f.id}>
                  <Link href={`/people/${p.id}`} className="flex items-center gap-3 text-[#EDEAE0] hover:text-[#F4C744]">
                    <Avatar person={p} />
                    <span className="truncate text-sm">{p.name}</span>
                  </Link>
                  <div className="mt-2">
                    <FriendButton
                      otherId={p.id}
                      otherName={p.name}
                      friendship={f as never}
                      currentUserId={userId}
                    />
                  </div>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      <div>
        <h2 className={heading}>Friends</h2>
        {friends.length === 0 ? (
          <p className="mt-3 text-sm text-[#8FA0B3]">
            No friends yet. Join a group, open someone&apos;s name and add them.
          </p>
        ) : (
          <ul className="mt-3 space-y-1">
            {friends.map((f) => {
              const p = byId.get(f.requester_id === userId ? f.addressee_id : f.requester_id)
              if (!p) return null
              const count = unreadByChat.get(f.id) ?? 0
              return (
                <li key={f.id}>
                  <Link
                    href={`/messages/${f.id}`}
                    className={`flex items-center gap-3 rounded-sm px-2 py-2 text-sm hover:bg-[#232D38] ${
                      activeId === f.id ? 'bg-[#232D38] text-[#F4C744]' : 'text-[#EDEAE0]'
                    }`}
                  >
                    <Avatar person={p} />
                    <span className="flex-1 truncate">{p.name}</span>
                    {count > 0 && (
                      <span className="rounded-full bg-[#F4C744] px-2 py-0.5 text-xs font-medium text-[#171F26]">
                        {count}
                      </span>
                    )}
                  </Link>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {sent.length > 0 && (
        <div>
          <h2 className={heading}>Sent requests</h2>
          <ul className="mt-3 space-y-2">
            {sent.map((f) => {
              const p = byId.get(f.addressee_id)
              if (!p) return null
              return (
                <li key={f.id} className="flex items-center justify-between gap-3 text-sm">
                  <Link href={`/people/${p.id}`} className="truncate text-[#EDEAE0] hover:text-[#F4C744]">
                    {p.name}
                  </Link>
                  <FriendButton
                    otherId={p.id}
                    otherName={p.name}
                    friendship={f as never}
                    currentUserId={userId}
                  />
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </aside>
  )
}
