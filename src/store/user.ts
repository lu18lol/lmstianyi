import { defineStore } from 'pinia'
import { ref } from 'vue'
import { supabase } from '@/lib/supabase'

export const useUserStore = defineStore('user', () => {
  const token = ref(localStorage.getItem('token') || '')
  const role = ref(localStorage.getItem('role') || 'student')
  const username = ref(localStorage.getItem('username') || '')
  const userId = ref(localStorage.getItem('userId') || '')

  function setUser(userData: { token: string; role: string; username: string; userId: string }) {
    token.value = userData.token
    role.value = userData.role
    username.value = userData.username
    userId.value = userData.userId
    
    localStorage.setItem('token', userData.token)
    localStorage.setItem('role', userData.role)
    localStorage.setItem('username', userData.username)
    localStorage.setItem('userId', userData.userId)
  }

  async function logout() {
    await supabase.auth.signOut()
    token.value = ''
    role.value = ''
    username.value = ''
    userId.value = ''
    localStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('username')
    localStorage.removeItem('userId')
  }

  return { token, role, username, userId, setUser, logout }
})
