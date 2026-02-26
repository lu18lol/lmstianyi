import { supabase } from '@/lib/supabase'

export interface Lesson {
  id?: number
  courseId: number
  seq: number
  title: string
  contentHtml: string
  videoUrl: string
  imageUrl?: string
  status?: number
}

export interface Question {
  id?: number
  lessonId: number
  type: number
  title: string
  options: string[]
  answer: string
  explanation: string
  score: number
}

export interface Checklist {
  id?: number
  lessonId: number
  content: string
  required: boolean
  needInput: boolean
}

// Lessons

export async function getLessons(courseId: number) {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('course_id', courseId)
    .order('seq', { ascending: true })
  
  if (error) throw error
  
  return (data || []).map((l: any) => ({
    id: l.id,
    courseId: l.course_id,
    seq: l.seq,
    title: l.title,
    contentHtml: l.content_html || '',
    videoUrl: l.video_url || '',
    imageUrl: l.image_url || undefined,
    status: l.status ?? 0
  }))
}

export async function getLesson(id: number) {
  const { data, error } = await supabase
    .from('lessons')
    .select('*')
    .eq('id', id)
    .single()
  
  if (error) throw error
  
  return {
    id: data.id,
    courseId: data.course_id,
    seq: data.seq,
    title: data.title,
    contentHtml: data.content_html || '',
    videoUrl: data.video_url || '',
    imageUrl: data.image_url || undefined,
    status: data.status ?? 0
  } as Lesson
}

export async function createLesson(data: Lesson) {
  const payload = {
    course_id: data.courseId,
    seq: data.seq,
    title: data.title,
    content_html: data.contentHtml || '',
    video_url: data.videoUrl || '',
    image_url: data.imageUrl || null,
    status: data.status ?? 0
  }
  
  const { data: result, error } = await supabase
    .from('lessons')
    .insert(payload)
    .select()
    .single()
  
  if (error) throw error
  return result
}

export async function updateLesson(data: Lesson) {
  if (!data.id) throw new Error('Missing id')
  
  const payload = {
    course_id: data.courseId,
    seq: data.seq,
    title: data.title,
    content_html: data.contentHtml || '',
    video_url: data.videoUrl || '',
    image_url: data.imageUrl || null,
    status: data.status ?? 0
  }
  
  const { error } = await supabase
    .from('lessons')
    .update(payload)
    .eq('id', data.id)
  
  if (error) throw error
  return true
}

export async function deleteLesson(id: number) {
  const { error } = await supabase
    .from('lessons')
    .delete()
    .eq('id', id)
  
  if (error) throw error
  return true
}

// Questions

export async function getLessonQuestions(lessonId: number) {
  const { data, error } = await supabase
    .from('lesson_questions')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('id')
  
  if (error) throw error
  
  return (data || []).map((q: any) => ({
    id: q.id,
    lessonId: q.lesson_id,
    type: q.type,
    title: q.title,
    options: q.options || [],
    answer: q.answer,
    explanation: q.explanation || '',
    score: q.score
  }))
}

export async function saveLessonQuestions(lessonId: number, questions: Question[]) {
  // Delete existing (simple sync strategy)
  const { error: delError } = await supabase
    .from('lesson_questions')
    .delete()
    .eq('lesson_id', lessonId)
  
  if (delError) throw delError

  if (questions.length === 0) return

  const payload = questions.map(q => ({
    lesson_id: lessonId,
    type: q.type,
    title: q.title,
    options: q.options,
    answer: q.answer,
    explanation: q.explanation,
    score: q.score
  }))
  
  const { error } = await supabase
    .from('lesson_questions')
    .insert(payload)
  
  if (error) throw error
}

// Checklists

export async function getLessonChecklists(lessonId: number) {
  const { data, error } = await supabase
    .from('lesson_checklists')
    .select('*')
    .eq('lesson_id', lessonId)
    .order('id')
  
  if (error) throw error
  
  return (data || []).map((c: any) => ({
    id: c.id,
    lessonId: c.lesson_id,
    content: c.content,
    required: c.required,
    needInput: c.need_input
  }))
}

// User Progress

export async function saveUserProgress(lessonId: number, status: 'in_progress' | 'completed') {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('user_lesson_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      status,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,lesson_id' })
  
  if (error) console.error('Error saving progress:', error)
}

export async function getUserProgress(lessonId: number) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('user_lesson_progress')
    .select('status')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single()
  
  if (error && error.code !== 'PGRST116') console.error('Error fetching progress:', error)
  return data?.status || null
}

export async function saveQuizAttempt(lessonId: number, score: number, answers: any) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('user_quiz_attempts')
    .insert({
      user_id: user.id,
      lesson_id: lessonId,
      score,
      answers
    })
  
  if (error) console.error('Error saving quiz attempt:', error)
}

export async function getQuizAttempts(lessonId: number) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return []

  const { data, error } = await supabase
    .from('user_quiz_attempts')
    .select('*')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .order('created_at', { ascending: false })
  
  if (error) console.error('Error fetching quiz attempts:', error)
  return data || []
}

export async function saveChecklistProgress(lessonId: number, items: any[], completed: boolean) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  const { error } = await supabase
    .from('user_checklist_progress')
    .upsert({
      user_id: user.id,
      lesson_id: lessonId,
      items,
      completed,
      updated_at: new Date().toISOString()
    }, { onConflict: 'user_id,lesson_id' })
  
  if (error) console.error('Error saving checklist progress:', error)
}

export async function getChecklistProgress(lessonId: number) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const { data, error } = await supabase
    .from('user_checklist_progress')
    .select('*')
    .eq('user_id', user.id)
    .eq('lesson_id', lessonId)
    .single()
  
  if (error && error.code !== 'PGRST116') console.error('Error fetching checklist progress:', error)
  return data
}

export async function saveLessonChecklists(lessonId: number, checklists: Checklist[]) {
  // Delete existing
  const { error: delError } = await supabase
    .from('lesson_checklists')
    .delete()
    .eq('lesson_id', lessonId)
  
  if (delError) throw delError

  if (checklists.length === 0) return

  const payload = checklists.map(c => ({
    lesson_id: lessonId,
    content: c.content,
    required: c.required,
    need_input: c.needInput
  }))
  
  const { error } = await supabase
    .from('lesson_checklists')
    .insert(payload)
  
  if (error) throw error
}
