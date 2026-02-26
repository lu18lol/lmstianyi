<template>
  <div class="course-detail animate-fade-in">
    <div class="header mb-8 bg-gradient-primary text-white p-8 rounded-2xl shadow-lg relative overflow-hidden">
      <div class="header-content relative z-10">
        <el-breadcrumb separator="/" class="mb-4 text-white/80">
          <el-breadcrumb-item :to="{ path: '/student/dashboard' }" class="!text-white/80 hover:!text-white">首页</el-breadcrumb-item>
          <el-breadcrumb-item class="!text-white">课程详情</el-breadcrumb-item>
        </el-breadcrumb>
        <h1 class="text-3xl font-bold mb-4 tracking-tight">{{ course.title }}</h1>
        <p class="text-lg text-white/90 mb-6 max-w-2xl">{{ course.desc }}</p>
        <div class="flex items-center gap-4 bg-white/10 p-4 rounded-xl backdrop-blur-sm w-fit">
          <span class="text-sm font-medium text-white">学习进度</span>
          <el-progress 
            :percentage="course.progress" 
            :text-inside="true" 
            :stroke-width="20" 
            class="w-64"
            color="#10B981"
          />
        </div>
      </div>
      <!-- Decorative circles -->
      <div class="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 rounded-full bg-white/10 blur-3xl"></div>
      <div class="absolute bottom-0 left-0 -ml-20 -mb-20 w-60 h-60 rounded-full bg-white/10 blur-2xl"></div>
    </div>

    <div class="lessons-list bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
      <div class="flex items-center justify-between mb-8">
        <h2 class="text-xl font-bold text-gray-800 flex items-center gap-2">
          <el-icon class="text-primary"><List /></el-icon>
          课时目录
        </h2>
        <el-tag type="info" round>{{ lessons.length }} 节课时</el-tag>
      </div>
      
      <el-timeline class="pl-2">
        <el-timeline-item
          v-for="(lesson, index) in lessons"
          :key="lesson.id"
          :timestamp="`第 ${index + 1} 课时`"
          placement="top"
          :type="lesson.status === 'completed' ? 'success' : 'primary'"
          :hollow="lesson.status !== 'completed'"
          class="timeline-item-anim"
          :style="{ animationDelay: `${index * 100}ms` }"
        >
          <div 
            class="lesson-card p-5 rounded-xl border border-gray-200 bg-white transition-all duration-300 transform hover:-translate-y-1 hover:shadow-lg hover:border-primary group cursor-pointer" 
            @click="goToLesson(lesson.id)"
          >
            <div class="flex justify-between items-start">
              <div class="flex-1">
                <h3 class="text-lg font-bold text-gray-800 group-hover:text-primary transition-colors mb-2 flex items-center gap-2">
                  {{ lesson.title }}
                  <el-icon v-if="lesson.status === 'completed'" class="text-success"><CircleCheckFilled /></el-icon>
                </h3>
                <p class="text-sm text-gray-500 leading-relaxed">{{ lesson.desc }}</p>
              </div>
              <el-tag :type="getStatusType(lesson.status)" effect="light" round class="ml-4">
                {{ getStatusText(lesson.status) }}
              </el-tag>
            </div>
          </div>
        </el-timeline-item>
      </el-timeline>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { List, CircleCheckFilled } from '@element-plus/icons-vue'
import { getCourse } from '@/api/course'
import { getLessons } from '@/api/lesson'
import { useUserStore } from '@/store/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const courseIdParam = route.params.id
const courseId = typeof courseIdParam !== 'undefined' ? Number(courseIdParam) : NaN

const course = ref({
  id: 0,
  title: '加载中...',
  desc: '',
  progress: 0
})

const lessons = ref<any[]>([])

const fetchData = async () => {
  try {
    if (!userStore.token) return
    if (!courseId || Number.isNaN(courseId)) {
      router.replace('/student/dashboard')
      return
    }
    const courseRes = await getCourse(courseId)
    course.value = {
      id: (courseRes as any).id,
      title: (courseRes as any).title,
      desc: (courseRes as any).description,
      progress: 0 // TODO: fetch progress
    }

    const lessonsRes = await getLessons(courseId)
    lessons.value = (lessonsRes as any).map((l: any) => ({
      id: l.id,
      title: l.title,
      desc: '点击开始学习', // Backend doesn't have short desc for lesson yet, using placeholder
      status: 'pending' // TODO: fetch status
    }))
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  if (!userStore.token) return
  fetchData()
})

const getStatusType = (status: string) => {
  switch (status) {
    case 'completed': return 'success'
    case 'in-progress': return 'primary'
    default: return 'info'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed': return '已完成'
    case 'in-progress': return '学习中'
    default: return '未开始'
  }
}

const goToLesson = (id: number) => {
  router.push(`/student/lesson/${id}`)
}
</script>

<style scoped>
.course-detail { max-width: 1000px; margin: 0 auto; padding-bottom: 40px; }

.bg-gradient-primary {
  background: linear-gradient(135deg, #3B82F6 0%, #6366F1 100%);
}

.text-white\/80 { color: rgba(255, 255, 255, 0.8); }
.text-white\/90 { color: rgba(255, 255, 255, 0.9); }
.backdrop-blur-sm { backdrop-filter: blur(4px); }
.bg-white\/10 { background-color: rgba(255, 255, 255, 0.1); }

/* Breadcrumb overrides */
:deep(.el-breadcrumb__inner) { color: inherit !important; }
:deep(.el-breadcrumb__separator) { color: rgba(255, 255, 255, 0.6) !important; }

.timeline-item-anim {
  animation: slideInRight 0.5s ease-out backwards;
}

@keyframes slideInRight {
  from { opacity: 0; transform: translateX(20px); }
  to { opacity: 1; transform: translateX(0); }
}

.text-3xl { font-size: 1.875rem; }
.text-lg { font-size: 1.125rem; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
.text-gray-800 { color: #1e293b; }
.text-gray-500 { color: #64748b; }
.rounded-2xl { border-radius: 16px; }
.rounded-xl { border-radius: 12px; }
.shadow-lg { box-shadow: var(--shadow-lg); }
.mb-8 { margin-bottom: 32px; }
.p-8 { padding: 32px; }
.p-4 { padding: 16px; }
.gap-4 { gap: 16px; }
.gap-2 { gap: 8px; }
.w-fit { width: fit-content; }
</style>
