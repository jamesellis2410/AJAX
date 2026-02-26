import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseKey)

const ROW_ID = 'a908-ajax'
const BUCKET = 'feedback-images'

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

async function compressImage(file, maxWidth = 1200, quality = 0.75) {
  return new Promise((resolve) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width)
      const canvas = document.createElement('canvas')
      canvas.width  = img.width  * scale
      canvas.height = img.height * scale
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      canvas.toBlob(resolve, 'image/jpeg', quality)
    }
    img.src = url
  })
}

export async function uploadImage(file, itemId, threadIdx) {
  const compressed = await compressImage(file)
  const path = `${itemId}/${threadIdx}-${Date.now()}.jpg`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, compressed, { contentType: 'image/jpeg', upsert: false })
  if (error) { console.error('Upload error:', error); return null }
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

export async function deleteImage(url) {
  const parts = url.split(`${BUCKET}/`)
  if (parts.length < 2) return
  await supabase.storage.from(BUCKET).remove([parts[1]])
}
