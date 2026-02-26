import { supabase } from '@/lib/supabase'

export interface Course {
  id?: number
  title: string
  description: string
  coverUrl: string
  status?: number
}

export async function getCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('id')
  
  if (error) throw error
  
  return (data || []).map((c: any) => ({
    id: c.id,
    title: c.title,
    description: c.description || '',
    coverUrl: c.cover_url || '',
    status: c.status ?? 0
  }))
}

export async function getCourse(id: number) {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) throw error
  
  return {
    id: data.id,
    title: data.title,
    description: data.description || '',
    coverUrl: data.cover_url || '',
    status: data.status ?? 0
  } as Course
}

export async function createCourse(data: Course) {
  const payload = {
    title: data.title,
    description: data.description || '',
    cover_url: data.coverUrl || '',
    status: data.status ?? 0
  }
  
  const { error } = await supabase
    .from('courses')
    .insert(payload)
  
  if (error) throw error
  return true
}

export async function updateCourse(data: Course) {
  if (!data.id) throw new Error('Missing id')
  
  const payload = {
    title: data.title,
    description: data.description || '',
    cover_url: data.coverUrl || '',
    status: data.status ?? 0
  }
  
  const { error } = await supabase
    .from('courses')
    .update(payload)
    .eq('id', data.id)
  
  if (error) throw error
  return true
}

export async function deleteCourse(id: number) {
  const { error } = await supabase
    .from('courses')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}
