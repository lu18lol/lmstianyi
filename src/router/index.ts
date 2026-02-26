// src/router/index.ts
import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/student/dashboard'
  },
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/pages/auth/Login.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/pages/auth/Register.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/student',
    component: () => import('@/components/layout/StudentLayout.vue'),
    meta: { requiresAuth: true, role: 'student' },
    children: [
      {
        path: 'dashboard',
        name: 'StudentDashboard',
        component: () => import('@/pages/student/Dashboard.vue'),
        meta: { title: '学习中心' }
      },
      {
        path: 'course/:id',
        name: 'CourseDetail',
        component: () => import('@/pages/student/CourseDetail.vue'),
        meta: { title: '课程详情' }
      },
      {
        path: 'lesson/:id',
        name: 'LessonLearn',
        component: () => import('@/pages/student/lesson/index.vue'),
        meta: { title: '课时学习' }
      },
      {
        path: 'lesson/:id/quiz',
        name: 'LessonQuiz',
        component: () => import('@/pages/student/lesson/Quiz.vue'),
        meta: { title: '课后小测' }
      },
      {
        path: 'lesson/:id/result',
        name: 'QuizResult',
        component: () => import('@/pages/student/QuizResult.vue'),
        meta: { title: '测试结果' }
      }
    ]
  },
  {
    path: '/admin',
    component: () => import('@/components/layout/AdminLayout.vue'),
    meta: { requiresAuth: true, role: 'admin' },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: () => import('@/pages/admin/Dashboard.vue'),
        meta: { title: '管理后台' }
      },
      {
        path: 'users',
        name: 'UserManage',
        component: () => import('@/pages/admin/UserManage.vue'),
        meta: { title: '用户管理' }
      },
      {
        path: 'courses',
        name: 'CourseManage',
        component: () => import('@/pages/admin/CourseManage.vue'),
        meta: { title: '课程管理' }
      },
      {
        path: 'invites',
        name: 'InviteManage',
        component: () => import('@/pages/admin/InviteManage.vue'),
        meta: { title: '邀请码' }
      },
      {
        path: 'course/:courseId/lessons',
        name: 'LessonManage',
        component: () => import('@/pages/admin/LessonManage.vue'),
        meta: { title: '课时管理' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  const userStore = useUserStore()
  const isAuthenticated = !!userStore.token
  
  if (to.meta.requiresAuth && !isAuthenticated) {
    next('/login')
  } else {
    next()
  }
})

export default router
