'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function joinGroup(groupId: string, message?: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to join a group.' }
  }

  const { data: group } = await supabase
    .from('groups')
    .select('requires_approval')
    .eq('id', groupId)
    .single()

  if (!group) {
    return { error: 'Group not found.' }
  }

  const { error } = await supabase.from('group_members').insert({
    group_id: groupId,
    user_id: user.id,
    status: group.requires_approval ? 'pending' : 'approved',
    message: message?.trim().slice(0, 200) || null,
  })

  if (error) {
    if (error.code === '23505') {
      return { error: null }
    }
    if (error.message.includes('full')) {
      return { error: 'This group is full.' }
    }
    return { error: error.message }
  }

  revalidatePath(`/groups/${groupId}`)
  return { error: null }
}

export async function leaveGroup(groupId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in.' }
  }

  const { error } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', user.id)

  if (error) {
    return { error: error.message }
  }

  revalidatePath(`/groups/${groupId}`)
  return { error: null }
}

export async function removeMember(groupId: string, userId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('group_members')
    .delete()
    .eq('group_id', groupId)
    .eq('user_id', userId)
    .select('user_id')

  if (error) {
    return { error: error.message }
  }
  if (!data || data.length === 0) {
    return { error: 'Could not remove that person.' }
  }

  revalidatePath(`/groups/${groupId}`)
  return { error: null }
}

export async function decideRequest(
  groupId: string,
  userId: string,
  decision: 'approved' | 'declined'
) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('group_members')
    .update({ status: decision })
    .eq('group_id', groupId)
    .eq('user_id', userId)
    .eq('status', 'pending')
    .select('user_id')

  if (error) {
    return { error: error.message }
  }
  if (!data || data.length === 0) {
    return { error: 'That request has already been handled.' }
  }

  revalidatePath(`/groups/${groupId}`)
  return { error: null }
}

export async function getGroupMembers(groupId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('group_members')
    .select('user_id, status, joined_at')
    .eq('group_id', groupId)
    .eq('status', 'approved')

  if (error) {
    console.error('Failed to fetch members:', error.message)
    return []
  }

  const ids = (data ?? []).map((m) => m.user_id)
  const { data: cards } = ids.length
    ? await supabase.from('profile_cards').select('id, name').in('id', ids)
    : { data: [] as { id: string; name: string }[] }
  const byId = new Map((cards ?? []).map((c) => [c.id, c]))

  return (data ?? []).map((m) => ({ ...m, profiles: byId.get(m.user_id) ?? null }))
}

export async function getPendingRequests(groupId: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('group_members')
    .select('user_id, message, joined_at')
    .eq('group_id', groupId)
    .eq('status', 'pending')
    .order('joined_at')

  if (error) {
    console.error('Failed to fetch requests:', error.message)
    return []
  }

  const ids = (data ?? []).map((m) => m.user_id)
  const { data: cards } = ids.length
    ? await supabase.from('profile_cards').select('id, name, degree, major').in('id', ids)
    : { data: [] as { id: string; name: string; degree: string | null; major: string | null }[] }
  const byId = new Map((cards ?? []).map((c) => [c.id, c]))

  return (data ?? []).map((m) => ({ ...m, profiles: byId.get(m.user_id) ?? null }))
}

export async function getMyMembershipStatus(groupId: string) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data } = await supabase
    .from('group_members')
    .select('status')
    .eq('group_id', groupId)
    .eq('user_id', user.id)
    .maybeSingle()

  return (data?.status as 'pending' | 'approved' | 'declined' | undefined) ?? null
}

export async function getMeetingLink(groupId: string) {
  const supabase = await createClient()

  const { data } = await supabase
    .from('group_links')
    .select('url')
    .eq('group_id', groupId)
    .maybeSingle()

  return data?.url ?? null
}
