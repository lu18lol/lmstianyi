<template>
  <div class="lesson-manage">
    <div class="header mb-4 flex items-center justify-between">
      <div class="flex items-center">
        <el-button @click="router.back()" class="mr-4">返回</el-button>
        <h2 class="text-xl font-bold">课时管理：{{ courseTitle }}</h2>
      </div>
      <el-button type="primary" @click="handleAdd">新增课时</el-button>
    </div>

    <el-table :data="tableData" style="width: 100%" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="课时标题" />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
            {{ scope.row.status === 1 ? '已发布' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="200">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 编辑/新增对话框 -->
    <el-drawer
      v-model="drawerVisible"
      :title="drawerTitle"
      size="900px"
      :before-close="handleCloseDrawer"
    >
      <el-tabs v-model="activeTab" class="px-4">
        <!-- 基础信息 Tab -->
        <el-tab-pane label="基础信息" name="basic">
          <el-form :model="form" label-width="80px" class="py-4">
            <el-form-item label="标题">
              <el-input v-model="form.title" placeholder="请输入课时标题" />
            </el-form-item>
            <el-form-item label="视频链接">
              <el-input v-model="form.videoUrl" placeholder="请输入视频URL（可选）" />
            </el-form-item>
            <el-form-item label="封面图片">
              <el-input v-model="form.imageUrl" placeholder="请输入图片URL（可选）" />
            </el-form-item>
            <el-form-item label="状态">
              <el-radio-group v-model="form.status">
                <el-radio :label="0">草稿</el-radio>
                <el-radio :label="1">发布</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item label="正文内容">
              <div style="border: 1px solid #ccc">
                <Toolbar
                  style="border-bottom: 1px solid #ccc"
                  :editor="editorRef"
                  :defaultConfig="toolbarConfig"
                  mode="default"
                />
                <Editor
                  style="height: 400px; overflow-y: hidden;"
                  v-model="form.contentHtml"
                  :defaultConfig="editorConfig"
                  mode="default"
                  @onCreated="handleCreated"
                />
              </div>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <!-- 题目管理 Tab -->
        <el-tab-pane label="测试题目" name="questions">
          <div class="mb-4">
            <el-button type="primary" size="small" @click="handleAddQuestion">新增题目</el-button>
          </div>
          <div v-for="(q, index) in currentQuestions" :key="index" class="question-item mb-4 p-4 border rounded relative">
            <el-button 
              type="danger" 
              circle 
              size="small" 
              class="absolute right-2 top-2"
              @click="removeQuestion(index)"
            >
              <el-icon><Delete /></el-icon>
            </el-button>
            
            <el-form label-width="60px" size="small">
              <el-form-item label="题目">
                <el-input v-model="q.title" type="textarea" :rows="2" />
              </el-form-item>
              <el-row :gutter="20">
                <el-col :span="12">
                  <el-form-item label="类型">
                    <el-select v-model="q.type">
                      <el-option label="单选" :value="1" />
                      <el-option label="多选" :value="2" />
                      <el-option label="判断" :value="3" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item label="分值">
                    <el-input-number v-model="q.score" :min="1" />
                  </el-form-item>
                </el-col>
              </el-row>
              
              <!-- 选项编辑 -->
              <el-form-item label="选项">
                <div v-for="(opt, oIdx) in q.options" :key="oIdx" class="flex mb-2">
                  <span class="mr-2 w-6">{{ String.fromCharCode(65 + Number(oIdx)) }}.</span>
                  <el-input v-model="q.options[oIdx]" placeholder="选项内容" />
                  <el-button type="danger" text @click="q.options.splice(oIdx, 1)" v-if="q.options.length > 2">-</el-button>
                </div>
                <el-button type="primary" link @click="q.options.push('')" v-if="q.options.length < 6">+ 添加选项</el-button>
              </el-form-item>

              <el-form-item label="正确答案">
                <el-input v-model="q.answer" placeholder="如：A 或 AB" />
              </el-form-item>
              <el-form-item label="解析">
                <el-input v-model="q.explanation" type="textarea" />
              </el-form-item>
            </el-form>
          </div>
        </el-tab-pane>

        <!-- 清单管理 Tab -->
        <el-tab-pane label="执行清单" name="checklist">
          <div class="mb-4">
            <el-button type="primary" size="small" @click="handleAddChecklist">新增清单项</el-button>
          </div>
          <el-table :data="currentChecklists" border>
            <el-table-column prop="content" label="内容">
              <template #default="{ row }">
                <el-input v-model="row.content" type="textarea" :rows="2" />
              </template>
            </el-table-column>
            <el-table-column label="需要填空" width="100" align="center">
              <template #default="{ row }">
                <el-switch v-model="row.needInput" />
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" align="center">
              <template #default="{ $index }">
                <el-button type="danger" circle size="small" @click="currentChecklists.splice($index, 1)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>

      <div class="drawer-footer flex justify-end mt-4 px-4 pb-4">
        <el-button @click="handleCloseDrawer">取消</el-button>
        <el-button type="primary" @click="handleSave">保存全部</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onBeforeUnmount, shallowRef, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Delete } from '@element-plus/icons-vue'
import '@wangeditor/editor/dist/css/style.css'
import { Editor, Toolbar } from '@wangeditor/editor-for-vue'
import { 
  getLessons, createLesson, updateLesson, deleteLesson, 
  getLessonQuestions, saveLessonQuestions,
  getLessonChecklists, saveLessonChecklists,
  type Lesson 
} from '@/api/lesson'
import { getCourse } from '@/api/course'

const route = useRoute()
const router = useRouter()
const courseId = Number(route.params.courseId)
const courseTitle = ref('加载中...')

// Editor
const editorRef = shallowRef()
const toolbarConfig = {}
const editorConfig: any = { placeholder: '请输入内容...', MENU_CONF: {} }
;(editorConfig as any).MENU_CONF['uploadImage'] = {
  customUpload(file: File, insertFn: (url: string, alt: string, href: string) => void) {
    const reader = new FileReader()
    reader.onload = () => {
      insertFn(reader.result as string, file.name, '')
    }
    reader.readAsDataURL(file)
  }
}
;(editorConfig as any).MENU_CONF['insertImage'] = {
  checkImage: () => true
}
const handleCreated = (editor: any) => { editorRef.value = editor }
onBeforeUnmount(() => {
  const editor = editorRef.value
  if (editor == null) return
  editor.destroy()
})

const tableData = ref<Lesson[]>([])

const fetchData = async () => {
  try {
    const res = await getLessons(courseId)
    tableData.value = res as any
  } catch (error) {
    ElMessage.error('获取课时列表失败')
  }
}

const fetchCourse = async () => {
  try {
    const res = await getCourse(courseId)
    courseTitle.value = (res as any).title
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  fetchData()
  fetchCourse()
})

const drawerVisible = ref(false)
const drawerTitle = ref('新增课时')
const activeTab = ref('basic')

const form = reactive<Lesson>({
  courseId: courseId,
  seq: 0,
  title: '',
  contentHtml: '',
  videoUrl: '',
  imageUrl: '',
  status: 0
})

const currentQuestions = ref<any[]>([])
const currentChecklists = ref<any[]>([])

const handleAdd = () => {
  drawerTitle.value = '新增课时'
  activeTab.value = 'basic'
  form.id = undefined
  form.title = ''
  form.contentHtml = ''
  form.videoUrl = ''
  form.imageUrl = ''
  form.status = 0
  form.seq = tableData.value.length + 1
  currentQuestions.value = []
  currentChecklists.value = []
  drawerVisible.value = true
}

const handleEdit = async (row: Lesson) => {
  drawerTitle.value = '编辑课时'
  activeTab.value = 'basic'
  Object.assign(form, row)
  
  // Load real data
  if (row.id) {
    try {
      const questions = await getLessonQuestions(row.id)
      currentQuestions.value = questions.map(q => ({
        ...q,
        options: [...q.options] // Clone options
      }))
      
      const checklists = await getLessonChecklists(row.id)
      currentChecklists.value = checklists.map(c => ({...c}))
    } catch (error) {
      ElMessage.error('获取关联数据失败')
    }
  } else {
    currentQuestions.value = []
    currentChecklists.value = []
  }
  
  drawerVisible.value = true
}

const handleDelete = (row: Lesson) => {
  ElMessageBox.confirm('确认删除该课时吗？', '提示', { type: 'warning' }).then(async () => {
    try {
      if (row.id) {
        await deleteLesson(row.id)
        ElMessage.success('删除成功')
        fetchData()
      }
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const handleCloseDrawer = () => {
  drawerVisible.value = false
}

// Question Logic
const handleAddQuestion = () => {
  currentQuestions.value.push({
    title: '',
    type: 1,
    options: ['选项A', '选项B', '选项C', '选项D'],
    answer: '',
    explanation: '',
    score: 10
  })
}

const removeQuestion = (index: number) => {
  currentQuestions.value.splice(index, 1)
}

// Checklist Logic
const handleAddChecklist = () => {
  currentChecklists.value.push({
    content: '',
    required: true,
    needInput: false
  })
}

const handleSave = async () => {
  if (!form.title) {
    ElMessage.warning('请填写标题')
    return
  }

  try {
    let lessonId = form.id

    if (lessonId) {
      await updateLesson(form)
    } else {
      const newLesson = await createLesson(form)
      lessonId = newLesson.id
    }

    if (lessonId) {
      // Save Questions
      await saveLessonQuestions(lessonId, currentQuestions.value)
      // Save Checklists
      await saveLessonChecklists(lessonId, currentChecklists.value)
    }

    drawerVisible.value = false
    ElMessage.success('保存成功')
    fetchData()
  } catch (error) {
    console.error(error)
    ElMessage.error('保存失败')
  }
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.mr-4 { margin-right: 16px; }
.mr-2 { margin-right: 8px; }
.mt-4 { margin-top: 16px; }
.py-4 { padding-top: 16px; padding-bottom: 16px; }
.px-4 { padding-left: 16px; padding-right: 16px; }
.pb-4 { padding-bottom: 16px; }
.p-4 { padding: 16px; }
.w-6 { width: 24px; display: inline-block; text-align: center; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
.flex { display: flex; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-end { justify-content: flex-end; }
.border { border: 1px solid #e5e7eb; }
.rounded { border-radius: 4px; }
.relative { position: relative; }
.absolute { position: absolute; }
.right-2 { right: 8px; }
.top-2 { top: 8px; }
</style>
