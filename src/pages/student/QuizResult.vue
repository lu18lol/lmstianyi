<template>
  <div class="quiz-result max-w-4xl mx-auto py-8 animate-fade-in">
    <div class="text-center mb-10">
      <div class="glass-effect p-10 rounded-3xl shadow-lg relative overflow-hidden">
        <div class="absolute inset-0 bg-gradient-to-b from-white/50 to-transparent pointer-events-none"></div>
        <div class="relative z-10">
          <h2 class="mb-6 text-2xl font-bold text-gray-800">测试结果</h2>
          
          <div class="score-circle mb-8 mx-auto flex items-center justify-center relative">
            <svg class="progress-ring" width="200" height="200">
              <circle
                class="progress-ring__circle-bg"
                stroke="#e2e8f0"
                stroke-width="12"
                fill="transparent"
                r="90"
                cx="100"
                cy="100"
              />
              <circle
                class="progress-ring__circle"
                :stroke="scoreColor"
                stroke-width="12"
                stroke-linecap="round"
                fill="transparent"
                r="90"
                cx="100"
                cy="100"
                :style="{ strokeDashoffset: strokeDashoffset }"
              />
            </svg>
            <div class="absolute flex flex-col items-center">
              <span class="text-6xl font-bold tracking-tighter" :style="{ color: scoreColor }">{{ result?.score || 0 }}</span>
              <span class="text-sm text-gray-400 font-medium mt-1">/ {{ result?.totalScore || 0 }}</span>
            </div>
          </div>
          
          <p class="text-xl font-medium mb-8 animate-bounce-slow" :style="{ color: scoreColor }">{{ feedbackText }}</p>
          
          <div class="flex justify-center gap-4">
            <el-button round size="large" @click="router.push(`/student/lesson/${result?.lessonId}`)">返回学习</el-button>
            <el-button type="primary" round size="large" @click="router.push('/student/course/1')" class="shadow-md hover:shadow-lg transition-shadow">返回课程目录</el-button>
          </div>
        </div>
      </div>
    </div>

    <div class="questions-review space-y-6" v-if="result">
      <div class="flex items-center gap-2 mb-6 px-2">
        <el-icon class="text-primary text-xl"><View /></el-icon>
        <h3 class="text-xl font-bold text-gray-800">答题回顾</h3>
      </div>
      
      <div v-for="(q, index) in result.questions" :key="q.id" class="animate-slide-in" :style="{ animationDelay: `${index * 100}ms` }">
        <QuizCard
          :question="q"
          :modelValue="result.answers[q.id]"
          :show-result="true"
        />
      </div>
    </div>
    
    <div v-else class="text-center text-secondary py-16 glass-effect rounded-2xl">
      <el-empty description="暂无测试记录，请先完成测试" />
      <el-button type="primary" round class="mt-4" @click="router.push('/student/course/1')">去学习</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'
import { useQuizStore } from '@/store/quiz'
import { View } from '@element-plus/icons-vue'
import QuizCard from '@/components/lesson/QuizCard.vue'

const router = useRouter()
const quizStore = useQuizStore()
const result = computed(() => quizStore.lastResult)

const scoreColor = computed(() => {
  const score = result.value?.score || 0
  const total = result.value?.totalScore || 1
  const ratio = score / total
  if (ratio >= 0.8) return '#10B981' // Success
  if (ratio >= 0.6) return '#F59E0B' // Warning
  return '#EF4444' // Danger
})

const feedbackText = computed(() => {
  const score = result.value?.score || 0
  const total = result.value?.totalScore || 1
  const ratio = score / total
  if (ratio === 1) return '太棒了！满分通过！🎉'
  if (ratio >= 0.8) return '成绩优秀，继续保持！👏'
  if (ratio >= 0.6) return '恭喜及格，再接再厉！💪'
  return '成绩不理想，建议重新学习本课时内容。📚'
})

// Progress Ring Logic
const circumference = 2 * Math.PI * 90
const strokeDashoffset = ref(circumference)

watchEffect(() => {
  if (result.value) {
    const score = result.value.score
    const total = result.value.totalScore
    const ratio = score / total
    // Animate after mount
    setTimeout(() => {
      strokeDashoffset.value = circumference - ratio * circumference
    }, 500)
  }
})

onMounted(() => {
  if (!result.value) {
    // 如果没有结果数据，可能是直接访问的
  }
})
</script>

<style scoped>
.quiz-result { padding-bottom: 60px; }

.score-circle {
  width: 200px;
  height: 200px;
}

.progress-ring__circle {
  transition: stroke-dashoffset 1s ease-out;
  transform: rotate(-90deg);
  transform-origin: 50% 50%;
  stroke-dasharray: 565.48; /* 2 * PI * 90 */
}

.animate-bounce-slow {
  animation: bounce 2s infinite;
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-5px); }
}

.text-6xl { font-size: 4rem; line-height: 1; }
.text-2xl { font-size: 1.5rem; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
.text-center { text-align: center; }
.text-secondary { color: var(--color-text-secondary); }
.mb-4 { margin-bottom: 16px; }
.mb-6 { margin-bottom: 24px; }
.mb-8 { margin-bottom: 32px; }
.mb-10 { margin-bottom: 40px; }
.mt-8 { margin-top: 32px; }
.space-y-6 > * + * { margin-top: 24px; }
.rounded-3xl { border-radius: 24px; }
.rounded-2xl { border-radius: 16px; }
</style>
