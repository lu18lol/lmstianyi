<template>
  <div class="course-manage">
    <div class="header mb-4 flex justify-between">
      <h2 class="text-xl font-bold">课程管理</h2>
      <el-button type="primary" @click="handleAdd">新增课程</el-button>
    </div>

    <el-table :data="tableData" style="width: 100%" border stripe>
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="课程标题" />
      <el-table-column prop="description" label="简介" show-overflow-tooltip />
      <el-table-column prop="status" label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.status === 1 ? 'success' : 'info'">
            {{ scope.row.status === 1 ? '已发布' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="250">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="primary" plain @click="handleLessons(scope.row)">课时管理</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="标题">
          <el-input v-model="form.title" />
        </el-form-item>
        <el-form-item label="简介">
          <el-input v-model="form.description" type="textarea" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status">
            <el-option label="草稿" :value="0" />
            <el-option label="发布" :value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <span class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSave">确定</el-button>
        </span>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getCourses, createCourse, updateCourse, deleteCourse, type Course } from '@/api/course'

const router = useRouter()

const tableData = ref<Course[]>([])

const fetchData = async () => {
  try {
    const res = await getCourses()
    tableData.value = res as any
  } catch (error) {
    ElMessage.error('获取课程列表失败')
  }
}

onMounted(() => {
  fetchData()
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增课程')
const form = reactive<Course>({
  title: '',
  description: '',
  coverUrl: '',
  status: 0
})

const handleAdd = () => {
  dialogTitle.value = '新增课程'
  form.id = undefined
  form.title = ''
  form.description = ''
  form.coverUrl = ''
  form.status = 0
  dialogVisible.value = true
}

const handleEdit = (row: Course) => {
  dialogTitle.value = '编辑课程'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: Course) => {
  ElMessageBox.confirm('确认删除该课程吗？', '提示', {
    type: 'warning'
  }).then(async () => {
    try {
      if (row.id) {
        await deleteCourse(row.id)
        ElMessage.success('删除成功')
        fetchData()
      }
    } catch (error) {
      ElMessage.error('删除失败')
    }
  })
}

const handleLessons = (row: Course) => {
  router.push(`/admin/course/${row.id}/lessons`)
}

const handleSave = async () => {
  if (!form.title) {
    ElMessage.warning('请填写标题')
    return
  }
  
  try {
    if (form.id) {
      await updateCourse(form)
    } else {
      await createCourse(form)
    }
    dialogVisible.value = false
    ElMessage.success('保存成功')
    fetchData()
  } catch (error) {
    ElMessage.error('保存失败')
  }
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
</style>
