import { supabase } from '@/lib/supabase'

export interface InviteSetting {
  id: number
  invite_code: string
  active: boolean
  updated_at: string
}

export async function getInviteSetting(): Promise<InviteSetting | null> {
  const { data, error } = await supabase
    .from('invite_settings')
    .select('*')
    .eq('id', 1)
    .single()
  if (error) {
    const msg = (error as any)?.message || ''
    // Table not found in schema cache or missing -> treat as not initialized
    if (error.code === 'PGRST116' || msg.includes('schema cache') || msg.includes('Could not find the table')) {
      return null
    }
    throw error
  }
  return data as InviteSetting
}

export async function updateInviteSetting(payload: { invite_code: string; active: boolean }) {
  const { error } = await supabase
    .from('invite_settings')
    .update({
      invite_code: payload.invite_code,
      active: payload.active,
      updated_at: new Date().toISOString()
    })
    .eq('id', 1)
  if (error) throw error
  return true
}
