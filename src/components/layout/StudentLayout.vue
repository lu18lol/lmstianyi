<template>
  <el-container class="h-screen bg-gradient-main">
    <el-header class="header flex-center glass-effect fixed-header z-50">
      <div class="logo text-gradient text-2xl font-bold tracking-tight">JIDA LMS</div>
      <div class="flex-grow"></div>
      <div class="flex-center gap-4">
        <el-avatar :size="32" class="cursor-pointer shadow-sm hover:shadow-md transition-all">{{ userStore.username.charAt(0).toUpperCase() }}</el-avatar>
        <el-dropdown trigger="click">
          <span class="el-dropdown-link flex-center cursor-pointer text-gray-600 hover:text-primary transition-colors">
            {{ userStore.username }}
            <el-icon class="el-icon--right"><arrow-down /></el-icon>
          </span>
          <template #dropdown>
            <el-dropdown-menu class="glass-dropdown">
              <el-dropdown-item @click="handleLogout">退出登录</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-main class="main-content">
      <div class="content-wrapper animate-fade-in">
        <router-view v-slot="{ Component }">
          <transition name="slide-fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </el-main>
  </el-container>
</template>

<script setup lang="ts">
import { useUserStore } from '@/store/user'
import { useRouter } from 'vue-router'
import { ArrowDown } from '@element-plus/icons-vue'

const userStore = useUserStore()
const router = useRouter()

const handleLogout = async () => {
  await userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.h-screen { height: 100vh; }
.bg-gradient-main {
  background: var(--color-bg-body);
  background-image: radial-gradient(at 0% 0%, rgba(59, 130, 246, 0.1) 0px, transparent 50%),
                    radial-gradient(at 100% 0%, rgba(139, 92, 246, 0.1) 0px, transparent 50%);
}
.header { 
  justify-content: space-between; 
  padding: 0 40px; 
  height: 64px;
}
.fixed-header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
}
.logo { font-size: 24px; }
.flex-grow { flex-grow: 1; }
.main-content {
  padding-top: 84px; /* 64px header + 20px gap */
  padding-left: 20px;
  padding-right: 20px;
  max-width: 1200px;
  margin: 0 auto;
  width: 100%;
  overflow-x: hidden;
}
.content-wrapper {
  min-height: calc(100vh - 84px);
}
.gap-4 { gap: 1rem; }
.cursor-pointer { cursor: pointer; }
.z-50 { z-index: 50; }
.text-gray-600 { color: #4b5563; }
.hover\:text-primary:hover { color: var(--color-primary); }
.transition-colors { transition: color 0.3s; }
.transition-all { transition: all 0.3s; }
.hover\:shadow-md:hover { box-shadow: var(--shadow-md); }
</style>
