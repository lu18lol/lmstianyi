<template>
  <div class="quiz-container max-w-3xl mx-auto py-8 animate-fade-in">
    <div class="header mb-6 flex justify-between items-center glass-effect p-4 rounded-xl sticky top-20 z-20 shadow-sm transition-all">
      <h1 class="text-xl font-bold flex items-center gap-2">
        <el-icon class="text-primary"><EditPen /></el-icon>
        课后小测：{{ lessonTitle }}
      </h1>
      <div class="timer font-mono text-xl font-bold flex items-center gap-2" :class="timeLeft < 60 ? 'text-danger animate-pulse' : 'text-primary'">
        <el-icon><Timer /></el-icon>
        {{ formatTime(timeLeft) }}
      </div>
    </div>

    <div v-if="questions.length > 0" class="questions-list space-y-6">
      <div v-for="(q, index) in questions" :key="q.id" class="animate-slide-in" :style="{ animationDelay: `${index * 100}ms` }">
        <QuizCard
          :question="q"
          v-model="answers[q.id]"
          :show-result="submitted"
        />
      </div>
    </div>
    
    <div v-else class="text-center py-12 glass-effect rounded-xl">
      <el-empty description="本课时暂无测试题目" />
      <el-button @click="router.back()" round>返回学习</el-button>
    </div>

    <div v-if="questions.length > 0" class="footer mt-8 flex justify-end gap-4 sticky bottom-8 z-20">
      <div class="glass-effect p-2 rounded-xl shadow-lg flex gap-4">
        <el-button @click="router.back()" round>放弃测试</el-button>
        <el-button type="primary" size="large" @click="handleSubmit" :disabled="submitted" round class="shadow-md hover:shadow-lg transition-shadow">
          提交试卷
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { EditPen, Timer } from '@element-plus/icons-vue'
import QuizCard from '@/components/lesson/QuizCard.vue'
import { getLesson, getLessonQuestions } from '@/api/lesson'
import { useQuizStore } from '@/store/quiz'

const route = useRoute()
const router = useRouter()
const quizStore = useQuizStore()
const lessonId = Number(route.params.id)

const lessonTitle = ref('加载中...')
const questions = ref<any[]>([])
const answers = ref<Record<number, string | string[]>>({})
const submitted = ref(false)
const timeLeft = ref(600) // 10分钟
let timer: any = null

const fetchLesson = async () => {
  try {
    const res = await getLesson(lessonId)
    lessonTitle.value = res.title
  } catch (error) {
    console.error(error)
  }
}

const fetchQuestions = async () => {
  try {
    console.log('Fetching questions for lesson:', lessonId)
    const res = await getLessonQuestions(lessonId)
    console.log('Questions fetched:', res)
    questions.value = res
  } catch (error) {
    console.error('Error fetching questions:', error)
    ElMessage.error('获取题目失败')
  }
}

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
}

import { saveQuizAttempt } from '@/api/lesson'

// ... (existing imports)

// ...

const handleSubmit = async () => {
  try {
    await ElMessageBox.confirm('确定要提交试卷吗？提交后将无法修改答案。', '提示', {
      confirmButtonText: '确认提交',
      cancelButtonText: '再检查一下',
      type: 'warning',
      roundButton: true,
    })
    
    submitted.value = true
    clearInterval(timer)
    
    // Calculate Score
    let score = 0
    let totalScore = 0
    
    questions.value.forEach(q => {
      totalScore += q.score
      const answer = answers.value[q.id]
      let isCorrect = false
      
      if (q.type === 2) {
        // Multi-select
        if (Array.isArray(answer)) {
          isCorrect = JSON.stringify(answer.sort()) === JSON.stringify(q.answer.split('').sort())
        }
      } else {
        isCorrect = answer === q.answer
      }
      
      if (isCorrect) {
        score += q.score
      }
    })
    
    // Save to DB
    await saveQuizAttempt(lessonId, score, answers.value)
    
    ElMessage.success(`考试结束！得分：${score}/${totalScore}`)
    
    // Save to store for Result page
    quizStore.setResult({
      lessonId,
      score,
      totalScore,
      answers: answers.value,
      questions: questions.value
    })
    
    // Redirect to Result page
    setTimeout(() => {
        router.replace(`/student/lesson/${lessonId}/result`)
    }, 1500)
    
  } catch (error) {
    if (error !== 'cancel') {
      console.error(error)
      ElMessage.error('提交失败')
    }
  }
}

onMounted(() => {
  fetchLesson()
  fetchQuestions()
  timer = setInterval(() => {
    if (timeLeft.value > 0) {
      timeLeft.value--
    } else {
      handleSubmit()
    }
  }, 1000)
})

onUnmounted(() => {
  clearInterval(timer)
})
</script>

<style scoped>
.space-y-6 > * + * { margin-top: 24px; }
.font-mono { font-family: monospace; }
.sticky { position: sticky; }
.top-20 { top: 80px; }
.bottom-8 { bottom: 32px; }
.animate-pulse { animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite; }

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: .5; }
}
</style>
