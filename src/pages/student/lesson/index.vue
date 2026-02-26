<template>
  <div class="lesson-learn animate-fade-in">
    <!-- Header Section -->
    <div class="header mb-6 bg-white/90 backdrop-blur-md p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-[84px] z-30 transition-all duration-300 flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div class="flex-1 min-w-0">
        <el-breadcrumb separator="/" class="mb-2">
          <el-breadcrumb-item :to="{ path: '/student/course/1' }" class="text-gray-500 hover:text-primary transition-colors">课程</el-breadcrumb-item>
          <el-breadcrumb-item class="font-medium text-gray-800 truncate">{{ lesson?.title }}</el-breadcrumb-item>
        </el-breadcrumb>
        <h1 class="text-2xl md:text-3xl font-bold text-gray-900 tracking-tight truncate" :title="lesson?.title">{{ lesson?.title }}</h1>
      </div>
      
      <div class="flex items-center gap-3 flex-shrink-0">
        <el-button plain round @click="router.back()" class="!px-5 hover:bg-gray-50">
          <el-icon class="mr-1"><ArrowLeft /></el-icon> 返回
        </el-button>
        <el-button type="primary" round @click="handleFinish" :disabled="!canFinish" class="shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all !px-6 !bg-primary !border-primary">
          标记完成 <el-icon class="ml-1"><Check /></el-icon>
        </el-button>
      </div>
    </div>

    <div class="content grid grid-cols-1 lg:grid-cols-3 gap-8 pb-10">
      <!-- Main Content -->
      <div class="main-col lg:col-span-2 space-y-6">
        <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-visible">
          <el-tabs v-model="activeTab" class="custom-tabs">
            <el-tab-pane label="学习资料" name="doc">
              <div class="p-8 min-h-[500px]">
                <div v-if="lesson?.imageUrl" class="mb-6 rounded-xl overflow-hidden shadow-sm">
                  <img :src="lesson.imageUrl" alt="Lesson Cover" class="w-full object-cover max-h-[400px]" />
                </div>
                <div class="markdown-body lesson-markdown prose prose-slate max-w-none break-words whitespace-normal leading-relaxed text-gray-700" v-html="lesson?.contentHtml"></div>
              </div>
            </el-tab-pane>
            <el-tab-pane label="视频教程" name="video">
              <div class="p-6">
                <div class="video-placeholder bg-gray-900 aspect-video flex flex-col items-center justify-center rounded-xl relative overflow-hidden group cursor-pointer shadow-inner">
                  <div class="absolute inset-0 bg-gradient-to-tr from-black/60 to-transparent z-10"></div>
                  <el-icon class="text-7xl text-white/80 group-hover:text-white group-hover:scale-110 transition-all z-20 drop-shadow-lg"><VideoPlay /></el-icon>
                  <p class="text-white/80 mt-4 z-20 font-medium tracking-wide">点击播放视频教程</p>
                </div>
              </div>
            </el-tab-pane>
          </el-tabs>
        </div>
      </div>

      <!-- Sidebar -->
      <div class="side-col lg:col-span-1 space-y-6">
        <div class="sticky top-[100px] space-y-6">
          <el-card class="quiz-card border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl overflow-hidden" :body-style="{ padding: '24px' }">
            <template #header>
              <div class="flex items-center justify-between border-b border-gray-100 pb-4 -mx-6 px-6 bg-gray-50/50">
                <span class="font-bold text-lg flex items-center gap-2 text-gray-800">
                  <el-icon class="text-primary"><EditPen /></el-icon> 课后小测
                </span>
                <el-tag type="warning" effect="dark" round size="small">必修</el-tag>
              </div>
            </template>
            <p class="text-sm text-gray-500 mb-6 leading-relaxed">完成学习内容后，请进行课后测试以巩固知识点。满分通过测试才可解锁下一章节。</p>
            <el-button type="primary" size="large" class="w-full !rounded-xl font-bold shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all bg-gradient-to-r from-blue-500 to-blue-600 border-none" @click="startQuiz">
              开始测试
            </el-button>
          </el-card>

          <el-card class="checklist-container border-none shadow-md hover:shadow-lg transition-shadow rounded-2xl overflow-hidden bg-white" :body-style="{ padding: '0' }">
            <ChecklistForm
              v-if="currentChecklist.length > 0"
              v-model:items="currentChecklist"
              @complete="handleChecklistComplete"
              class="p-6"
            />
            <div v-else class="p-8 text-center text-gray-400">
              <el-icon class="text-3xl mb-2"><List /></el-icon>
              <p>暂无执行清单</p>
            </div>
          </el-card>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { VideoPlay, Check, EditPen, ArrowLeft, List } from '@element-plus/icons-vue'
import ChecklistForm from '@/components/lesson/ChecklistForm.vue'
import { getLesson, getLessonChecklists, getChecklistProgress, saveChecklistProgress, type Lesson } from '@/api/lesson'

const route = useRoute()
const router = useRouter()
const activeTab = ref('doc')
const isChecklistCompleted = ref(false)

const lessonId = computed(() => Number(route.params.id))
const lesson = ref<Lesson | null>(null)
const currentChecklist = ref<any[]>([])

const fetchLesson = async () => {
  if (!lessonId.value) return
  try {
    const res = await getLesson(lessonId.value)
    lesson.value = res as any
    
    // Fetch Checklists
    console.log('Fetching checklists for lesson:', lessonId.value)
    const checklists = await getLessonChecklists(lessonId.value)
    
    // Fetch Progress
    const savedProgress = await getChecklistProgress(lessonId.value)
    
    console.log('Checklists fetched:', checklists)
    currentChecklist.value = checklists.map(c => {
      const saved = savedProgress?.items?.find((i: any) => i.id === c.id)
      return {
        ...c,
        checked: saved?.checked || false,
        inputValue: saved?.inputValue || ''
      }
    })
  } catch (error) {
    console.error('Error fetching lesson data:', error)
  }
}

// Watch route change to reload checklist & lesson (init on first render)
watch(lessonId, () => {
  fetchLesson()
  isChecklistCompleted.value = false
}, { immediate: true })

const canFinish = computed(() => isChecklistCompleted.value)

const startQuiz = () => {
  router.push(`/student/lesson/${lessonId.value}/quiz`)
}

const handleChecklistComplete = async () => {
  isChecklistCompleted.value = true
  await saveChecklistProgress(lessonId.value, currentChecklist.value, true)
}

// Watch for checklist changes to save progress
watch(currentChecklist, async (newVal) => {
  if (newVal.length > 0) {
    const allRequiredChecked = newVal.filter(i => i.required).every(i => i.checked)
    await saveChecklistProgress(lessonId.value, newVal, allRequiredChecked)
  }
}, { deep: true })

const handleFinish = () => {
  // TODO: 提交完成状态到 store/backend
  // 这里暂时直接跳回课程页
  router.push('/student/course/1')
}
</script>

<style scoped>
.lesson-learn { max-width: 1200px; margin: 0 auto; padding-bottom: 60px; }
.grid { display: grid; }
.grid-cols-1 { grid-template-columns: repeat(1, minmax(0, 1fr)); }
.lg\:grid-cols-3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.lg\:col-span-2 { grid-column: span 2 / span 2; }
.lg\:col-span-1 { grid-column: span 1 / span 1; }
.gap-8 { gap: 32px; }
.space-y-6 > * + * { margin-top: 24px; }

.bg-gray-900 { background-color: #111827; }
.aspect-video { aspect-ratio: 16 / 9; }
.text-7xl { font-size: 4.5rem; line-height: 1; }
.rounded-2xl { border-radius: 16px; }
.rounded-xl { border-radius: 12px; }
.shadow-sm { box-shadow: var(--shadow-sm); }
.shadow-md { box-shadow: var(--shadow-md); }
.shadow-lg { box-shadow: var(--shadow-lg); }

/* Custom Tabs Styling */
:deep(.el-tabs__header) {
  margin-bottom: 0;
  border-bottom: 1px solid var(--color-border-light);
  padding: 0 16px;
}
:deep(.el-tabs__nav-wrap::after) {
  height: 1px;
  background-color: var(--color-border-light);
}
:deep(.el-tabs__item) {
  font-size: 16px;
  height: 56px;
  line-height: 56px;
  font-weight: 500;
  color: var(--color-text-regular);
}
:deep(.el-tabs__item.is-active) {
  font-weight: 700;
  color: var(--color-primary);
}

.prose {
  color: var(--color-text-regular);
  line-height: 1.75;
}
:deep(.prose h1), :deep(.prose h2), :deep(.prose h3) {
  color: var(--color-text-main);
  margin-top: 1.5em;
  margin-bottom: 0.8em;
  font-weight: 700;
}
:deep(.prose p) {
  margin-bottom: 1.25em;
}
:deep(.prose ul) {
  list-style-type: disc;
  padding-left: 1.5em;
  margin-bottom: 1.25em;
}
:deep(.prose li) {
  margin-bottom: 0.5em;
}

.sticky { position: sticky; }
.top-20 { top: 80px; } /* Header height + gap */
.top-40 { top: 100px; }

.video-placeholder {
  transition: transform 0.3s;
}
</style>
