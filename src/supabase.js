import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

const ROW_ID = 'a908-ajax'

export async function loadRegister() {
  const { data, error } = await supabase
    .from('registers')
    .select('data')
    .eq('id', ROW_ID)
    .single()
  if (error || !data) return null
  return data.data
}

export async function saveRegister(payload) {
  const { error } = await supabase
    .from('registers')
    .upsert({ id: ROW_ID, data: payload, updated_at: new Date().toISOString() })
  if (error) console.error('Save error:', error)
}
