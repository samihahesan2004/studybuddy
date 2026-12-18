'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function getBlockedIds() {
  const supabase = await createClient()
  const { data } = await supabase.rpc('blocked_ids')
  return ((data ?? []) as unknown as string[]).filter(Boolean)
}

export async function blockUser(userId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'You must be logged in.' }
  if (user.id === userId) return { error: "You can't block yourself." }

  const { error } = await supabase.from('blocks').insert({ blocked_id: userId })
  if (error && error.code !== '23505') return { error: error.message }

  revalidatePath('/', 'layout')
  return { error: null }
}

export async function unblockUser(userId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'You must be logged in.' }

  const { error } = await supabase
    .from('blocks')
    .delete()
    .eq('blocker_id', user.id)
    .eq('blocked_id', userId)
  if (error) return { error: error.message }

  revalidatePath('/people/blocked')
  return { error: null }
}
