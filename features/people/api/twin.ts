'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function drawTwin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'You must be logged in.', found: false }

  const { data, error } = await supabase.rpc('draw_twin')
  if (error) return { error: error.message, found: false }

  revalidatePath('/dashboard')
  return { error: null, found: !!data }
}
