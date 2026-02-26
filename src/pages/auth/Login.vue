<template>
  <div class="login-container flex items-center justify-center min-h-screen bg-gray-50 relative overflow-hidden">
    <!-- Animated Background Elements -->
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 z-0"></div>
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-blob"></div>
    <div class="absolute top-1/2 -right-24 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
    <div class="absolute -bottom-24 left-1/3 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl animate-blob animation-delay-4000"></div>

    <div class="login-box bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md z-10 border border-white/50 animate-fade-in-up">
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 mb-6 shadow-lg shadow-blue-500/30 transform hover:scale-105 transition-transform duration-300">
          <el-icon class="text-3xl text-white"><Reading /></el-icon>
        </div>
        <h2 class="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 mb-3 tracking-tight">JIDA LMS</h2>
        <p class="text-gray-500 font-medium">开启您的专业学习之旅</p>
      </div>
      
      <el-form :model="form" @submit.prevent="handleLogin" size="large" class="space-y-6">
        <el-form-item class="!mb-0">
          <el-input 
            v-model="form.username" 
            placeholder="用户名" 
            :prefix-icon="User"
            class="custom-input h-12"
          />
        </el-form-item>
        <el-form-item class="!mb-2">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="密码" 
            :prefix-icon="Lock"
            show-password
            class="custom-input h-12"
          />
        </el-form-item>
        
        <div class="flex items-center justify-between text-sm">
          <el-checkbox v-model="rememberMe" label="记住我" size="small" />
          <a href="#" class="text-blue-600 hover:text-blue-700 font-medium transition-colors">忘记密码？</a>
        </div>

        <el-button 
          type="primary" 
          native-type="submit" 
          class="w-full !h-12 !text-lg !font-bold !rounded-xl shadow-lg shadow-blue-500/30 hover:!shadow-blue-500/40 hover:!-translate-y-0.5 transition-all duration-300 bg-gradient-to-r from-blue-600 to-indigo-600 border-none" 
          :loading="loading"
        >
          {{ loading ? '登录中...' : '登 录' }}
        </el-button>
        
        <div class="text-center mt-8 text-sm text-gray-500">
          还没有账号？
          <router-link to="/register" class="text-blue-600 hover:text-blue-700 font-bold hover:underline transition-all">
            立即注册
          </router-link>
        </div>
      </el-form>
    </div>
    
    <div class="absolute bottom-6 text-center w-full text-gray-400 text-xs font-medium tracking-wide">
      © {{ new Date().getFullYear() }} JIDA LMS. All rights reserved.
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/store/user'
import { ElMessage } from 'element-plus'
import { User, Lock, Reading } from '@element-plus/icons-vue'
import { supabase } from '@/lib/supabase'

const router = useRouter()
const userStore = useUserStore()
const form = reactive({ username: '', password: '' })
const loading = ref(false)
const rememberMe = ref(false)

const handleLogin = async () => {
  if (!form.username || !form.password) {
    ElMessage.warning('请输入用户名和密码')
    return
  }

  loading.value = true
  
  try {
    const uname = form.username.trim().toLowerCase()
    const candidates = (() => {
      if (!uname) return []
      if (!uname.includes('@')) {
        return [`${uname}@noemail.com`, `${uname}@noemail.jida`]
      }
      if (uname.endsWith('@noemail.jida')) {
        return [uname, uname.replace(/@noemail\.jida$/, '@noemail.com')]
      }
      if (uname.endsWith('@noemail.com')) {
        return [uname, uname.replace(/@noemail\.com$/, '@noemail.jida')]
      }
      return [uname]
    })()

    let loginData: any = null
    let lastError: any = null

    for (const email of candidates) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: form.password
      })
      if (!error && data?.session) {
        loginData = data
        break
      }
      lastError = error
    }

    if (!loginData) throw lastError || new Error('登录失败')

    const role = (loginData.user.user_metadata && loginData.user.user_metadata.role) || 'student'
    const metaUsername = (loginData.user.user_metadata && (loginData.user.user_metadata.username || loginData.user.user_metadata.name)) || form.username || 'User'
    userStore.setUser({
      token: loginData.session.access_token,
      role: role,
      username: metaUsername,
      userId: loginData.user.id
    })

    ElMessage.success('登录成功')

    if (role === 'admin') {
      router.push('/admin/dashboard')
    } else {
      router.push('/student/dashboard')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '登录失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Custom Input Styling */
:deep(.el-input__wrapper) {
  background-color: rgba(243, 244, 246, 0.8);
  box-shadow: none !important;
  border: 1px solid transparent;
  border-radius: 12px;
  transition: all 0.3s ease;
  padding: 0 16px;
}

:deep(.el-input__wrapper:hover) {
  background-color: rgba(255, 255, 255, 0.9);
  border-color: #e5e7eb;
  box-shadow: 0 0 0 4px rgba(243, 244, 246, 0.5) !important;
}

:deep(.el-input__wrapper.is-focus) {
  background-color: #ffffff;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1) !important;
}

:deep(.el-input__inner) {
  font-weight: 500;
  color: #1f2937;
  height: 48px;
}

/* Animations */
@keyframes blob {
  0% { transform: translate(0px, 0px) scale(1); }
  33% { transform: translate(30px, -50px) scale(1.1); }
  66% { transform: translate(-20px, 20px) scale(0.9); }
  100% { transform: translate(0px, 0px) scale(1); }
}

.animate-blob {
  animation: blob 7s infinite;
}

.animation-delay-2000 {
  animation-delay: 2s;
}

.animation-delay-4000 {
  animation-delay: 4s;
}

@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-fade-in-up {
  animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
}
</style>
