'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export type Friendship = {
  id: string
  requester_id: string
  addressee_id: string
  status: 'pending' | 'accepted'
}

export type Message = {
  id: string
  sender_id: string
  body: string
  created_at: string
  read_at: string | null
  image_path: string | null
  image_url: string | null
}

async function currentUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  return { supabase, user }
}

export async function getRelationship(otherId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return null

  const { data } = await supabase
    .from('friendships')
    .select('id, requester_id, addressee_id, status')
    .or(
      `and(requester_id.eq.${user.id},addressee_id.eq.${otherId}),and(requester_id.eq.${otherId},addressee_id.eq.${user.id})`
    )
    .maybeSingle()

  return (data as Friendship | null) ?? null
}

export async function sendFriendRequest(userId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return { error: 'You must be logged in.' }
  if (user.id === userId) return { error: "You can't add yourself." }

  const { error } = await supabase
    .from('friendships')
    .insert({ addressee_id: userId, status: 'pending' })

  if (error) {
    if (error.code === '23505') return { error: null }
    return { error: error.message }
  }

  revalidatePath(`/people/${userId}`)
  revalidatePath('/messages')
  return { error: null }
}

export async function acceptFriendRequest(friendshipId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return { error: 'You must be logged in.' }

  const { data, error } = await supabase
    .from('friendships')
    .update({ status: 'accepted' })
    .eq('id', friendshipId)
    .eq('status', 'pending')
    .select('id')

  if (error) return { error: error.message }
  if (!data || data.length === 0) return { error: 'That request is no longer there.' }

  revalidatePath('/messages')
  return { error: null }
}

export async function removeFriendship(friendshipId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return { error: 'You must be logged in.' }

  const { error } = await supabase.from('friendships').delete().eq('id', friendshipId)
  if (error) return { error: error.message }

  revalidatePath('/messages')
  return { error: null }
}

export async function sendMessage(friendshipId: string, body: string, imagePath?: string) {
  const { supabase, user } = await currentUser()
  if (!user) return { error: 'You must be logged in.' }

  const text = body.trim().slice(0, 1000)
  if (!text && !imagePath) return { error: 'Write something first.' }
  if (imagePath && !imagePath.startsWith(`${friendshipId}/${user.id}-`)) {
    return { error: 'That photo is not valid.' }
  }

  const { error } = await supabase
    .from('messages')
    .insert({ friendship_id: friendshipId, body: text, image_path: imagePath ?? null })

  if (error) return { error: error.message }
  return { error: null }
}

export async function deleteMessage(messageId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return { error: 'You must be logged in.' }

  const { data: row } = await supabase
    .from('messages')
    .select('image_path')
    .eq('id', messageId)
    .maybeSingle()

  const { error } = await supabase.from('messages').delete().eq('id', messageId)
  if (error) return { error: error.message }

  if (row?.image_path) {
    await supabase.storage.from('chat-media').remove([row.image_path])
  }
  return { error: null }
}

export async function getMessages(friendshipId: string) {
  const { supabase, user } = await currentUser()
  if (!user) return []

  const { data } = await supabase
    .from('messages')
    .select('id, sender_id, body, created_at, read_at, image_path')
    .eq('friendship_id', friendshipId)
    .order('created_at', { ascending: true })
    .limit(300)

  const rows = (data ?? []) as Omit<Message, 'image_url'>[]
  const paths = rows.map((m) => m.image_path).filter(Boolean) as string[]
  const urls = new Map<string, string>()
  if (paths.length > 0) {
    const { data: signed } = await supabase.storage
      .from('chat-media')
      .createSignedUrls(paths, 21600)
    for (const s of signed ?? []) {
      if (s.path && s.signedUrl) urls.set(s.path, s.signedUrl)
    }
  }

  await supabase
    .from('messages')
    .update({ read_at: new Date().toISOString() })
    .eq('friendship_id', friendshipId)
    .neq('sender_id', user.id)
    .is('read_at', null)

  await supabase
    .from('notifications')
    .update({ read_at: new Date().toISOString() })
    .eq('friendship_id', friendshipId)
    .eq('type', 'new_message')
    .is('read_at', null)

  return rows.map((m) => ({
    ...m,
    image_url: m.image_path ? urls.get(m.image_path) ?? null : null,
  })) as Message[]
}
