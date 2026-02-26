import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://uifjvtgjioemplshumww.supabase.co'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZmp2dGdqaW9lbXBsc2h1bXd3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTk2MDU0NywiZXhwIjoyMDg3NTM2NTQ3fQ.hfIBRvCBMz5qJn0QDmjA-ogFk3x4MNTicha7qJZLdgA'

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function check() {
  console.log('\n🔍 正在检查数据库状态...')
  let missing = []
  let success = []

  // 1. Check profiles.email column
  try {
    const { error } = await supabase.from('profiles').select('email').limit(1)
    if (error) {
      missing.push('profiles 表缺少 email 字段 (需要执行 SQL 脚本)')
    } else {
      success.push('profiles 表 email 字段已存在')
    }
  } catch (e) {
    missing.push(`检查 profiles 失败: ${e.message}`)
  }

  // 2. Check user_lesson_progress table
  try {
    const { error } = await supabase.from('user_lesson_progress').select('count').limit(1)
    if (error) {
       missing.push('user_lesson_progress 表缺失 (需要执行 SQL 脚本)')
    } else {
       success.push('user_lesson_progress 表已存在')
    }
  } catch (e) {
    missing.push(`检查进度表失败: ${e.message}`)
  }

  // Report
  if (success.length > 0) {
    console.log('\n✅ 已就绪项:')
    success.forEach(s => console.log(`   - ${s}`))
  }

  if (missing.length > 0) {
    console.log('\n❌ 待完成项 (请务必执行 SQL):')
    missing.forEach(m => console.log(`   - ${m}`))
    process.exit(1)
  } else {
    console.log('\n🎉 数据库结构检查全部通过！您可以开始验证功能流程了。')
  }
}

check()