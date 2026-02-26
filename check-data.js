
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://uifjvtgjioemplshumww.supabase.co'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZmp2dGdqaW9lbXBsc2h1bXd3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTk2MDU0NywiZXhwIjoyMDg3NTM2NTQ3fQ.hfIBRvCBMz5qJn0QDmjA-ogFk3x4MNTicha7qJZLdgA'

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function main() {
  const { count: lessons } = await supabase.from('lessons').select('*', { count: 'exact', head: true })
  const { count: questions } = await supabase.from('lesson_questions').select('*', { count: 'exact', head: true })
  const { count: checklists } = await supabase.from('lesson_checklists').select('*', { count: 'exact', head: true })

  console.log('Lessons:', lessons)
  console.log('Questions:', questions)
  console.log('Checklists:', checklists)

  // List first 5 lessons with their IDs and titles and status and seq
  const { data: lessonList } = await supabase.from('lessons').select('id, title, status, seq').limit(5)
  console.log('Sample Lessons:', lessonList)

  // List first 5 questions with type
  const { data: questionList } = await supabase.from('lesson_questions').select('id, lesson_id, title, type').limit(5)
  console.log('Sample Questions:', questionList)
  
  // Count questions per lesson
  const { data: qCounts } = await supabase.from('lesson_questions').select('lesson_id')
  const qMap = {}
  qCounts.forEach(q => {
    qMap[q.lesson_id] = (qMap[q.lesson_id] || 0) + 1
  })
  console.log('Questions per Lesson ID:', qMap)

  // Check RLS policies
  const { data: policies, error } = await supabase.from('pg_policies').select('*').eq('tablename', 'lesson_questions')
  // pg_policies is a system view, usually not accessible via API directly unless exposed or using RPC.
  // Actually, standard Supabase API doesn't expose system tables.
  // But we can try RPC if available, or just check if we can select from lesson_questions as anon.
  
  // Try to select as ANON (simulate by creating a new client without service key)
  const anonClient = createClient(supabaseUrl, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZmp2dGdqaW9lbXBsc2h1bXd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE5NjA1NDcsImV4cCI6MjA4NzUzNjU0N30.YTvkWhqd-7KozLOgdG7Rz_D6cIgC_leW07og_UHisLI')
  
  // Fetch questions for lesson 1 as anon
  const { data: anonQuestions, error: anonError } = await anonClient.from('lesson_questions').select('*').eq('lesson_id', 1)
  console.log('Anon Questions (Lesson 1):', anonQuestions ? anonQuestions.length : 'Error', anonError)
  
  // Fetch checklist for lesson 1 as anon
  const { data: anonChecklists, error: anonCheckError } = await anonClient.from('lesson_checklists').select('*').eq('lesson_id', 1)
  console.log('Anon Checklists (Lesson 1):', anonChecklists ? anonChecklists.length : 'Error', anonCheckError)

  // Check Progress Tables
  console.log('\n--- Checking Database Schema ---')
  try {
    // 1. Check profiles.email
    const { error: profileError } = await supabase.from('profiles').select('email').limit(1)
    if (profileError) {
      console.log('❌ [CRITICAL] profiles.email column MISSING. Please run the SQL migration!')
    } else {
      console.log('✅ profiles.email column exists.')
    }

    // 2. Check Progress Tables
    const { error: progressError } = await supabase.from('user_lesson_progress').select('count').limit(1)
    if (progressError) console.error('user_lesson_progress table missing or error:', progressError.message)
    else console.log('user_lesson_progress table exists')

    const { error: quizError } = await supabase.from('user_quiz_attempts').select('count').limit(1)
    if (quizError) console.error('user_quiz_attempts table missing or error:', quizError.message)
    else console.log('user_quiz_attempts table exists')

    const { error: checklistError } = await supabase.from('user_checklist_progress').select('count').limit(1)
    if (checklistError) console.error('user_checklist_progress table missing or error:', checklistError.message)
    else console.log('user_checklist_progress table exists')
  } catch (e) {
    console.error('Error checking progress tables:', e)
  }
}

main()
