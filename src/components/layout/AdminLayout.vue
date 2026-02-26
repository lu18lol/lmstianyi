<template>
  <el-container class="h-screen bg-gray-50">
    <el-aside width="240px" class="aside-menu shadow-lg z-10">
      <div class="logo-admin flex-center">
        <span class="text-xl font-bold text-white tracking-wide">LMS 管理后台</span>
      </div>
      <el-menu
        active-text-color="#60A5FA"
        background-color="#1e293b"
        class="el-menu-vertical-demo border-none"
        :default-active="activeMenu"
        text-color="#94a3b8"
        :router="true"
      >
        <el-menu-item index="/admin/dashboard">
          <el-icon><DataBoard /></el-icon>
          <span>控制台</span>
        </el-menu-item>
        <el-menu-item index="/admin/users">
          <el-icon><User /></el-icon>
          <span>用户管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/courses">
          <el-icon><Document /></el-icon>
          <span>课程管理</span>
        </el-menu-item>
        <el-menu-item index="/admin/invites">
          <el-icon><Key /></el-icon>
          <span>邀请码</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header glass-effect flex-center justify-between px-6 sticky top-0 z-20">
        <div class="text-gray-500 text-sm">欢迎回来，管理员</div>
        <div class="flex-center gap-4">
          <el-avatar :size="32" class="cursor-pointer bg-primary-light">A</el-avatar>
          <el-button type="danger" plain size="small" round @click="handleLogout">退出</el-button>
        </div>
      </el-header>
      <el-main class="main-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '@/store/user'
import { DataBoard, User, Document, Key } from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const activeMenu = computed(() => route.path)

const handleLogout = async () => {
  await userStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.h-screen { height: 100vh; }
.bg-gray-50 { background-color: #f8fafc; }
.aside-menu {
  background-color: #1e293b;
  transition: width 0.3s;
}
.logo-admin {
  height: 64px;
  background: linear-gradient(to right, #1e293b, #0f172a);
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}
.border-none { border-right: none; }
.header { height: 64px; }
.justify-between { justify-content: space-between; }
.px-6 { padding-left: 24px; padding-right: 24px; }
.gap-4 { gap: 16px; }
.main-content {
  padding: 24px;
  overflow-x: hidden;
}
.bg-primary-light { background-color: var(--color-primary-light); color: white; }

/* Custom Menu Styles */
:deep(.el-menu-item) {
  margin: 4px 8px;
  border-radius: 8px;
  height: 50px;
}
:deep(.el-menu-item:hover) {
  background-color: rgba(255, 255, 255, 0.05) !important;
}
:deep(.el-menu-item.is-active) {
  background-color: var(--color-primary) !important;
  color: white !important;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.3);
}
</style>
