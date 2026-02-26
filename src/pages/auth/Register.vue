<template>
  <div class="login-container flex items-center justify-center min-h-screen bg-gray-50 relative overflow-hidden">
    <!-- Animated Background Elements -->
    <div class="absolute inset-0 bg-gradient-to-br from-blue-50 to-indigo-50 z-0"></div>
    <div class="absolute -top-24 -left-24 w-96 h-96 bg-blue-400/20 rounded-full blur-3xl animate-blob"></div>
    <div class="absolute top-1/2 -right-24 w-80 h-80 bg-purple-400/20 rounded-full blur-3xl animate-blob animation-delay-2000"></div>
    <div class="absolute -bottom-24 left-1/3 w-80 h-80 bg-indigo-400/20 rounded-full blur-3xl animate-blob animation-delay-4000"></div>

    <div class="login-box bg-white/80 backdrop-blur-xl p-10 rounded-3xl shadow-2xl w-full max-w-md z-10 border border-white/50 animate-fade-in-up">
      <div class="text-center mb-8">
        <h2 class="text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600 mb-3 tracking-tight">注册账号</h2>
        <p class="text-gray-500 font-medium">加入 JIDA LMS 开启学习之旅</p>
      </div>
      
      <el-form :model="form" @submit.prevent="handleRegister" size="large" class="space-y-4">
        <el-form-item class="!mb-0">
          <el-input 
            v-model="form.username" 
            placeholder="用户名" 
            :prefix-icon="User"
            class="custom-input h-12"
          />
        </el-form-item>
        <el-form-item class="!mb-0">
          <el-input 
            v-model="form.password" 
            type="password" 
            placeholder="密码 (至少6位)" 
            :prefix-icon="Lock"
            show-password
            class="custom-input h-12"
          />
        </el-form-item>
        <el-form-item class="!mb-0">
          <el-input 
            v-model="form.inviteCode" 
            placeholder="邀请码（必填）" 
            :prefix-icon="Key"
            class="custom-input h-12"
          />
        </el-form-item>
        <el-form-item class="!mb-0">
          <el-input 
            v-model="form.realName" 
            placeholder="真实姓名" 
            :prefix-icon="User"
            class="custom-input h-12"
          />
        </el-form-item>
        
        <el-button 
          type="primary" 
          native-type="submit" 
          class="w-full !h-12 !text-lg !font-bold !rounded-xl shadow-lg shadow-blue-500/30 hover:!shadow-blue-500/40 hover:!-translate-y-0.5 transition-all duration-300 bg-gradient-to-r from-blue-600 to-indigo-600 border-none mt-4" 
          :loading="loading"
        >
          {{ loading ? '注册中...' : '立即注册' }}
        </el-button>
        
        <div class="text-center mt-6 text-sm text-gray-500">
          已有账号？
          <router-link to="/login" class="text-blue-600 hover:text-blue-700 font-bold hover:underline transition-all">
            去登录
          </router-link>
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Key } from '@element-plus/icons-vue'
import { supabase } from '@/lib/supabase'
import { getInviteSetting } from '@/api/invite'

const router = useRouter()
const form = reactive({ username: '', password: '', realName: '', inviteCode: '' })
const loading = ref(false)

const handleRegister = async () => {
  if (!form.username || !form.password || !form.realName || !form.inviteCode) {
    ElMessage.warning('请填写完整信息')
    return
  }
  if (form.password.length < 6) {
    ElMessage.warning('密码至少需要6位')
    return
  }

  loading.value = true
  
  try {
    // Validate invite code
    const setting = await getInviteSetting()
    if (!setting || !setting.active || form.inviteCode.trim() !== setting.invite_code) {
      ElMessage.error('邀请码不正确或未开放注册')
      loading.value = false
      return
    }

    const pseudoEmail = `${form.username.trim().toLowerCase()}@noemail.com`
    const { data, error } = await supabase.auth.signUp({
      email: pseudoEmail,
      password: form.password,
      options: {
        data: {
          name: form.realName,
          username: form.username
        }
      }
    })

    if (error) throw error

    if (data.user) {
      ElMessage.success('注册成功，请登录')
      router.push('/login')
    }
  } catch (error: any) {
    ElMessage.error(error.message || '注册失败')
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
/* Reuse Login styles */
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
