'use server'

import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { TALKING_LEVELS, SESSION_LENGTHS, GROUP_VIBES } from '@/lib/groupOptions'

function isHttpsLink(value: string) {
  try {
    return new URL(value).protocol === 'https:'
  } catch {
    return false
  }
}

export async function createGroup(formData: FormData) {
  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return { error: 'You must be logged in to create a group.' }
  }

  const title = ((formData.get('title') as string) ?? '').trim()
  const courseCode = ((formData.get('course_code') as string) ?? '').trim().toUpperCase()
  const description = ((formData.get('description') as string) ?? '').trim()
  const format = formData.get('format') === 'online' ? 'online' : 'in_person'
  const address = ((formData.get('location') as string) ?? '').trim()
  const meetingLink = ((formData.get('meeting_link') as string) ?? '').trim()
  const dateTime = formData.get('date_time') as string
  const maxMembers = Math.min(50, Math.max(2, Number(formData.get('max_members')) || 10))
  const requiresApproval = formData.get('requires_approval') === 'true'

  const talkingValue = Number(formData.get('talking_level'))
  const talkingLevel = TALKING_LEVELS.some((o) => o.value === talkingValue) ? talkingValue : null
  const sessionValue = formData.get('session_length') as string
  const sessionLength = SESSION_LENGTHS.some((o) => o.value === sessionValue) ? sessionValue : null
  const vibeValue = formData.get('group_vibe') as string
  const groupVibe = GROUP_VIBES.some((o) => o.value === vibeValue) ? vibeValue : null

  if (!title) return { error: 'Give your group a name.' }
  if (!courseCode) return { error: 'Add a course code.' }
  if (!dateTime) return { error: 'Pick a date and time.' }
  if (format === 'in_person' && !address) return { error: 'Add an address or meeting spot.' }
  if (format === 'online' && !isHttpsLink(meetingLink)) {
    return { error: 'Add a meeting link that starts with https://' }
  }

  const { data: group, error } = await supabase
    .from('groups')
    .insert({
      title,
      course_code: courseCode,
      description: description || null,
      location: format === 'online' ? 'Online' : address,
      date_time: dateTime,
      max_members: maxMembers,
      created_by: user.id,
      format,
      requires_approval: requiresApproval,
      talking_level: talkingLevel,
      session_length: sessionLength,
      group_vibe: groupVibe,
    })
    .select()
    .single()

  if (error) {
    return { error: error.message }
  }

  const { error: memberError } = await supabase.from('group_members').insert({
    group_id: group.id,
    user_id: user.id,
    status: 'approved',
  })

  if (memberError) {
    await supabase.from('groups').delete().eq('id', group.id)
    return { error: memberError.message }
  }

  if (format === 'online') {
    const { error: linkError } = await supabase
      .from('group_links')
      .insert({ group_id: group.id, url: meetingLink })

    if (linkError) {
      await supabase.from('groups').delete().eq('id', group.id)
      return { error: linkError.message }
    }
  }

  redirect(`/groups/${group.id}`)
}

export async function getGroups() {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('groups')
    .select(
      'id, title, course_code, description, location, date_time, max_members, created_at, format, requires_approval, talking_level, session_length, group_vibe'
    )
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Failed to fetch groups:', error.message)
    return []
  }

  return data
}

export async function getGroup(id: string) {
  const supabase = await createClient()

  const { data, error } = await supabase
    .from('groups')
    .select('*')
    .eq('id', id)
    .single()

  if (error) {
    console.error('Failed to fetch group:', error.message)
    return null
  }

  return data
}
