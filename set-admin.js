
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://uifjvtgjioemplshumww.supabase.co'
const serviceRoleKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpZmp2dGdqaW9lbXBsc2h1bXd3Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3MTk2MDU0NywiZXhwIjoyMDg3NTM2NTQ3fQ.hfIBRvCBMz5qJn0QDmjA-ogFk3x4MNTicha7qJZLdgA'

const supabase = createClient(supabaseUrl, serviceRoleKey)

async function main() {
  // Allow CLI args: --email=, --password=, --username=, --role=
  const args = process.argv.slice(2).reduce((acc, item) => {
    const m = item.match(/^--([^=]+)=(.*)$/)
    if (m) acc[m[1]] = m[2]
    return acc
  }, /** @type {Record<string,string>} */ ({}))

  const email = (args.email || 'test001@noemail.com').toLowerCase()
  const password = args.password || 'test12345'
  const username = args.username || (email.split('@')[0] || 'test001')
  const role = args.role || 'student'

  // 1) Create or fetch user (autoconfirm)
  const createRes = await supabase.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username, name: username, role }
  })
  if (createRes.error && !String(createRes.error.message || '').includes('already')) {
    console.error('Create user error:', createRes.error)
  }

  // 2) Ensure user exists and get id
  const list = await supabase.auth.admin.listUsers()
  if (list.error) {
    console.error('List users error:', list.error)
    return
  }
  const targetUser = list.data.users.find(u => u.email === email)
  if (!targetUser) {
    console.error('User not found:', email)
    return
  }

  // 3) Ensure password & metadata are set (idempotent)
  const upd = await supabase.auth.admin.updateUserById(targetUser.id, { password, user_metadata: { username, name: username, role } })
  if (upd.error) {
    console.error('Update password error:', upd.error)
    return
  }

  // 4) Upsert profile role
  const upsert = await supabase.from('profiles').upsert({ id: targetUser.id, role })
  if (upsert.error) {
    console.error('Upsert profile error:', upsert.error)
    return
  }

  console.log(`✅ User ready: ${email} / ${password} (username: ${username}, role: ${role})`)
}

main()
