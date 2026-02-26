import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { createClient } from '@supabase/supabase-js'
import { marked } from 'marked'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const supabaseUrl = 'https://uifjvtgjioemplshumww.supabase.co'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZmp2dGdqaW9lbXBsc2h1bXd3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTk2MDU0NywiZXhwIjoyMDg3NTM2NTQ3fQ.hfIBRvCBMz5qJn0QDmjA-ogFk3x4MNTicha7qJZLdgA'

const supabase = createClient(supabaseUrl, serviceRoleKey)

function extractLessonsFromMock() {
  const file = path.resolve(__dirname, 'src/api/mock/data/lessons.ts')
  const content = fs.readFileSync(file, 'utf8')
  const lessons = []
  // Capture ID to map questions later
  const regex = /id:\s*(\d+),[\s\S]*?title:\s*'([^']+)'\s*,[\s\S]*?contentHtml:\s*marked\.parse\(\s*`([\s\S]*?)`\s*\)/g
  let m
  while ((m = regex.exec(content)) !== null) {
    const id = parseInt(m[1])
    const title = m[2]
    const md = m[3]
    const html = marked.parse(md)
    lessons.push({ mockId: id, title, contentHtml: html })
  }
  return lessons
}

function extractDataFromMock() {
  const file = path.resolve(__dirname, 'src/api/mock/data/questions.ts')
  let content = fs.readFileSync(file, 'utf8')
  
  // Remove imports
  content = content.replace(/import\s+.*;/g, '')
  // Remove export keywords
  content = content.replace(/export\s+const/g, 'const')
  // Return both arrays
  content += '\nreturn { questions, checklists };'
  
  try {
    const fn = new Function(content)
    return fn()
  } catch (e) {
    console.error('Failed to extract data from mock file:', e)
    return { questions: [], checklists: [] }
  }
}

async function ensureCourse(title, description = '', coverUrl = '', status = 1) {
  const { data, error } = await supabase.from('courses').select('*').eq('title', title).maybeSingle()
  if (error && error.code !== 'PGRST116') {
    throw error
  }
  if (data) return data
  const { data: inserted, error: insErr } = await supabase
    .from('courses')
    .insert({ title, description, cover_url: coverUrl, status })
    .select()
    .single()
  if (insErr) throw insErr
  return inserted
}

async function fetchExistingLessons(courseId) {
  const { data, error } = await supabase
    .from('lessons')
    .select('id, title, seq')
    .eq('course_id', courseId)
  
  if (error) throw error
  return data
}

async function insertQuestions(lessonMap, questions) {
  let count = 0
  // First, clear existing questions for these lessons to avoid duplicates
  const realLessonIds = Object.values(lessonMap)
  if (realLessonIds.length > 0) {
    await supabase.from('lesson_questions').delete().in('lesson_id', realLessonIds)
  }

  for (const q of questions) {
    const realLessonId = lessonMap[q.lessonId]
    if (!realLessonId) {
      console.warn(`Skipping question ${q.id}: Mock Lesson ID ${q.lessonId} not found in map`)
      continue
    }
    const payload = {
      lesson_id: realLessonId,
      type: q.type || 1,
      title: q.title,
      options: q.options,
      answer: q.answer,
      explanation: q.explanation || '',
      score: q.score || 10
    }
    const { error } = await supabase.from('lesson_questions').insert(payload)
    if (error) {
      console.error('Insert question error:', q.title, error)
    } else {
      count++
    }
  }
  return count
}

async function insertChecklists(lessonMap, checklists) {
  let count = 0
  // First, clear existing checklists
  const realLessonIds = Object.values(lessonMap)
  if (realLessonIds.length > 0) {
    await supabase.from('lesson_checklists').delete().in('lesson_id', realLessonIds)
  }

  for (const c of checklists) {
    const realLessonId = lessonMap[c.lessonId]
    if (!realLessonId) {
      console.warn(`Skipping checklist ${c.id}: Mock Lesson ID ${c.lessonId} not found in map`)
      continue
    }
    const payload = {
      lesson_id: realLessonId,
      content: c.content,
      required: c.required !== undefined ? c.required : true,
      need_input: c.needInput || false
    }
    const { error } = await supabase.from('lesson_checklists').insert(payload)
    if (error) {
      console.error('Insert checklist error:', c.content, error)
    } else {
      count++
    }
  }
  return count
}

async function main() {
  const lessons = extractLessonsFromMock()
  const { questions, checklists } = extractDataFromMock()
  
  if (!lessons.length) {
    console.error('No lessons extracted from mock file.')
    process.exit(1)
  }
  console.log(`Found ${lessons.length} lessons, ${questions.length} questions, ${checklists.length} checklists from mock.`)
  
  const courseTitle = '居家水光工厂实战课'
  const course = await ensureCourse(
    courseTitle,
    '从入门到精通的销售与售后全流程培训',
    'https://placeholder.com/course.jpg',
    1
  )
  
  // Fetch existing lessons from DB
  const existingLessons = await fetchExistingLessons(course.id)
  console.log(`Found ${existingLessons.length} existing lessons in DB for course "${courseTitle}".`)

  // Build Map: Mock Lesson ID -> Real Lesson ID
  // Match by Title
  const lessonMap = {}
  let matchCount = 0
  for (const mockLesson of lessons) {
    const realLesson = existingLessons.find(l => l.title === mockLesson.title)
    if (realLesson) {
      lessonMap[mockLesson.mockId] = realLesson.id
      matchCount++
    } else {
      console.warn(`Could not find real lesson for mock lesson: "${mockLesson.title}"`)
    }
  }
  console.log(`Mapped ${matchCount}/${lessons.length} lessons.`)

  if (matchCount === 0) {
    console.error('No lessons matched. Please check if lesson titles match between mock and DB.')
    return
  }
  
  // Insert questions
  if (questions.length > 0) {
    const qCount = await insertQuestions(lessonMap, questions)
    console.log(`✅ Seeded ${qCount} questions.`)
  }

  // Insert checklists
  if (checklists.length > 0) {
    const cCount = await insertChecklists(lessonMap, checklists)
    console.log(`✅ Seeded ${cCount} checklists.`)
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
