<template>
  <el-card class="quiz-card card-hover" shadow="never">
    <div class="question-header mb-6">
      <div class="flex items-center gap-3 mb-2">
        <el-tag :type="getTypeTag(question.type)" effect="dark" round class="px-3 py-1 font-bold">{{ getTypeLabel(question.type) }}</el-tag>
        <span class="text-xs text-gray-400 font-mono">ID: {{ Math.floor(Math.random() * 1000) }}</span>
      </div>
      <div class="text-lg font-medium text-gray-800 leading-relaxed">{{ question.title }}</div>
    </div>
    
    <div class="options-list space-y-3">
      <el-radio-group v-if="question.type === 1 || question.type === 3" v-model="selectedOption" @change="handleChange" class="w-full flex flex-col gap-3">
        <div 
          v-for="(opt, idx) in question.options" 
          :key="idx" 
          class="option-wrapper transition-all duration-200"
          :class="{ 'selected-option': selectedOption === getOptionLabel(Number(idx)) }"
        >
          <el-radio :label="getOptionLabel(Number(idx))" class="w-full !h-auto !p-4 !mr-0 flex items-center">
            <span class="font-bold mr-2 text-primary">{{ getOptionLabel(Number(idx)) }}.</span>
            <span class="text-gray-700 whitespace-normal break-words text-left flex-1">{{ opt }}</span>
          </el-radio>
        </div>
      </el-radio-group>
      
      <el-checkbox-group v-if="question.type === 2" v-model="selectedOptions" @change="handleChange" class="w-full flex flex-col gap-3">
        <div 
          v-for="(opt, idx) in question.options" 
          :key="idx" 
          class="option-wrapper transition-all duration-200"
          :class="{ 'selected-option': selectedOptions.includes(getOptionLabel(Number(idx))) }"
        >
          <el-checkbox :label="getOptionLabel(Number(idx))" class="w-full !h-auto !p-4 !mr-0 flex items-center">
            <span class="font-bold mr-2 text-primary">{{ getOptionLabel(Number(idx)) }}.</span>
            <span class="text-gray-700 whitespace-normal break-words text-left flex-1">{{ opt }}</span>
          </el-checkbox>
        </div>
      </el-checkbox-group>
    </div>

    <transition name="el-fade-in-linear">
      <div v-if="showResult" class="result-feedback mt-6 p-5 rounded-xl border" :class="isCorrect ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'">
        <div class="flex items-center gap-2 mb-2">
          <el-icon :class="isCorrect ? 'text-success' : 'text-danger'" class="text-xl">
            <CircleCheckFilled v-if="isCorrect" />
            <CircleCloseFilled v-else />
          </el-icon>
          <span :class="isCorrect ? 'text-success' : 'text-danger'" class="font-bold text-lg">
            {{ isCorrect ? '回答正确' : '回答错误' }}
          </span>
        </div>
        <div class="text-sm text-gray-600 leading-relaxed pl-7">
          <span class="font-bold text-gray-800">解析：</span>{{ question.explanation }}
        </div>
      </div>
    </transition>
  </el-card>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue'

const props = defineProps<{
  question: any
  modelValue: string | string[]
  showResult?: boolean
}>()

const emit = defineEmits(['update:modelValue'])

const selectedOption = ref<string>('')
const selectedOptions = ref<string[]>([])

const isCorrect = computed(() => {
  if (props.question.type === 2) {
    // 多选比较数组
    return JSON.stringify(selectedOptions.value.sort()) === JSON.stringify(props.question.answer.split('').sort())
  }
  return selectedOption.value === props.question.answer
})

const getTypeTag = (type: number) => {
  switch (type) {
    case 1: return 'primary'
    case 2: return 'warning'
    case 3: return 'info'
    default: return ''
  }
}

const getTypeLabel = (type: number) => {
  switch (type) {
    case 1: return '单选'
    case 2: return '多选'
    case 3: return '判断'
    default: return ''
  }
}

const getOptionLabel = (index: number) => {
  if (props.question.type === 3) return index === 0 ? 'A' : 'B'
  return String.fromCharCode(65 + index) // A, B, C...
}

const handleChange = () => {
  if (props.question.type === 2) {
    emit('update:modelValue', selectedOptions.value)
  } else {
    emit('update:modelValue', selectedOption.value)
  }
}

// Watch for external value changes (e.g., loading saved answers)
watch(() => props.modelValue, (val) => {
  if (props.question.type === 2) {
    selectedOptions.value = (val as string[]) || []
  } else {
    selectedOption.value = (val as string) || ''
  }
}, { immediate: true })
</script>

<style scoped>
.quiz-card {
  border-radius: var(--border-radius-large);
  border: 1px solid var(--color-border-light);
  background: white;
  margin-bottom: 24px;
}

.option-wrapper {
  border: 1px solid var(--color-border);
  border-radius: var(--border-radius-base);
  margin-bottom: 12px;
  background-color: white;
}

.option-wrapper:hover {
  background-color: var(--color-bg-hover);
  border-color: var(--color-primary-light);
}

.selected-option {
  background-color: var(--el-color-primary-light-9);
  border-color: var(--color-primary);
  box-shadow: 0 0 0 1px var(--color-primary);
}

.w-full { width: 100%; }
.mb-6 { margin-bottom: 24px; }
.mb-2 { margin-bottom: 8px; }
.mt-6 { margin-top: 24px; }
.p-5 { padding: 20px; }
.gap-3 { gap: 12px; }
.gap-2 { gap: 8px; }
.flex { display: flex; }
.items-center { align-items: center; }
.text-xs { font-size: 0.75rem; }
.text-lg { font-size: 1.125rem; }
.text-xl { font-size: 1.25rem; }
.font-mono { font-family: monospace; }
.font-medium { font-weight: 500; }
.font-bold { font-weight: 700; }
.leading-relaxed { line-height: 1.625; }
.text-gray-400 { color: #94a3b8; }
.text-gray-600 { color: #475569; }
.text-gray-700 { color: #334155; }
.text-gray-800 { color: #1e293b; }
.bg-green-50 { background-color: #ecfdf5; }
.border-green-100 { border-color: #d1fae5; }
.bg-red-50 { background-color: #fef2f2; }
.border-red-100 { border-color: #fee2e2; }
.rounded-xl { border-radius: 12px; }
.pl-7 { padding-left: 28px; }

/* Override Element Styles */
:deep(.el-radio__label), :deep(.el-checkbox__label) {
  display: flex;
  align-items: center;
  width: 100%;
  padding-left: 12px;
}
</style>
