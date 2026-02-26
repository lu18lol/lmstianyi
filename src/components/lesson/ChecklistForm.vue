<template>
  <el-card class="checklist-card" shadow="hover">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="font-bold">执行清单</span>
        <el-tag :type="completionStatus.type">{{ completionStatus.text }}</el-tag>
      </div>
    </template>
    
    <div class="checklist-items">
      <div v-for="item in items" :key="item.id" class="checklist-item mb-4 p-3 bg-gray-50 rounded">
        <div class="flex items-start">
          <el-checkbox v-model="item.checked" @change="handleCheck(item)" class="mr-2" />
          <div class="flex-grow">
            <div class="item-content mb-2" :class="{ 'line-through text-gray-400': item.checked }">
              {{ item.content }}
              <span v-if="item.required" class="text-danger ml-1">*</span>
            </div>
            
            <div v-if="item.needInput" class="input-area mt-2">
              <el-input
                v-model="item.inputValue"
                type="textarea"
                :rows="2"
                placeholder="在此填写执行记录..."
                :disabled="item.checked"
              />
              <div class="mt-2 text-right">
                <el-button 
                  type="primary" 
                  size="small" 
                  :disabled="item.checked || !item.inputValue"
                  @click="submitItem(item)"
                >
                  提交记录
                </el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="progress-bar mt-4">
      <el-progress :percentage="progress" :format="progressFormat" />
    </div>
  </el-card>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { ElMessage } from 'element-plus'

interface ChecklistItem {
  id: number
  content: string
  required: boolean
  checked: boolean
  needInput?: boolean
  inputValue?: string
}

const props = defineProps<{
  items: ChecklistItem[]
}>()

const emit = defineEmits(['update:items', 'complete'])

const progress = computed(() => {
  if (props.items.length === 0) return 0
  const checkedCount = props.items.filter(i => i.checked).length
  return Math.round((checkedCount / props.items.length) * 100)
})

const completionStatus = computed(() => {
  if (progress.value === 100) return { type: 'success', text: '已完成' }
  if (progress.value > 0) return { type: 'warning', text: '进行中' }
  return { type: 'info', text: '未开始' }
})

const progressFormat = (percentage: number) => {
  const checkedCount = props.items.filter(i => i.checked).length
  return `${checkedCount}/${props.items.length}`
}

const handleCheck = (item: ChecklistItem) => {
  if (item.needInput && item.checked && !item.inputValue) {
    item.checked = false
    ElMessage.warning('请先填写执行记录并提交')
    return
  }
  emit('update:items', props.items)
  checkCompletion()
}

const submitItem = (item: ChecklistItem) => {
  item.checked = true
  ElMessage.success('记录提交成功')
  emit('update:items', props.items)
  checkCompletion()
}

const checkCompletion = () => {
  if (progress.value === 100) {
    emit('complete')
  }
}
</script>

<style scoped>
.checklist-item { border: 1px solid var(--color-border-light); }
.bg-gray-50 { background-color: #f9fafb; }
.line-through { text-decoration: line-through; }
.text-gray-400 { color: #9ca3af; }
.text-danger { color: var(--color-danger); }
.font-bold { font-weight: 700; }
.flex-grow { flex-grow: 1; }
.mr-2 { margin-right: 8px; }
.ml-1 { margin-left: 4px; }
.mt-2 { margin-top: 8px; }
.mt-4 { margin-top: 16px; }
.mb-2 { margin-bottom: 8px; }
.mb-4 { margin-bottom: 16px; }
.p-3 { padding: 12px; }
.rounded { border-radius: 4px; }
</style>
