import { defineStore } from 'pinia'
import { ref } from 'vue'

export interface QuizResultData {
  lessonId: number
  score: number
  totalScore: number
  answers: Record<number, string | string[]>
  questions: any[]
}

export const useQuizStore = defineStore('quiz', () => {
  const lastResult = ref<QuizResultData | null>(null)

  function setResult(data: QuizResultData) {
    lastResult.value = data
  }

  function clearResult() {
    lastResult.value = null
  }

  return { lastResult, setResult, clearResult }
})
