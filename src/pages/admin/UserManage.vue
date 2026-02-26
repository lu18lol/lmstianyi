<template>
  <div class="user-manage">
    <div class="header mb-4 flex justify-between">
      <h2 class="text-xl font-bold">用户管理</h2>
      <el-button type="primary" :disabled="true">新增用户</el-button>
    </div>

    <el-table :data="tableData" style="width: 100%" border stripe>
      <el-table-column prop="id" label="ID" width="100" show-overflow-tooltip />
      <el-table-column prop="username" label="用户名" width="120" />
      <el-table-column prop="realName" label="真实姓名" width="120" />
      <el-table-column prop="email" label="邮箱" width="180" show-overflow-tooltip />
      <el-table-column prop="position" label="岗位" width="120" />
      <el-table-column prop="role" label="角色" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'primary'">
            {{ scope.row.role === 'admin' ? '管理员' : '学员' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createTime" label="注册时间" width="180" />
      <el-table-column label="操作" width="180">
        <template #default="scope">
          <el-button size="small" type="info" @click="viewProgress(scope.row)">进度</el-button>
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="progressDialogVisible" :title="`${currentStudentName} 的学习进度`" width="800px">
      <el-table :data="progressData" stripe border>
        <el-table-column prop="lesson_seq" label="序号" width="60" />
        <el-table-column prop="lesson_title" label="课时" show-overflow-tooltip />
        <el-table-column prop="learn_status" label="学习状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.learn_status === 'completed' ? 'success' : 'info'">
              {{ row.learn_status === 'completed' ? '已完成' : '进行中/未开始' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="quiz_score" label="测验得分" width="100">
          <template #default="{ row }">
            <span :class="{'text-green-600 font-bold': row.quiz_score >= 80}">{{ row.quiz_score }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="checklist_completed" label="清单状态" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.checklist_completed" color="#67C23A"><Check /></el-icon>
            <el-icon v-else color="#909399"><Close /></el-icon>
          </template>
        </el-table-column>
      </el-table>
    </el-dialog>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="500px">
      <el-form :model="form" label-width="80px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" :disabled="!!form.id" />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="form.realName" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" disabled />
        </el-form-item>
        <el-form-item label="岗位">
          <el-input v-model="form.position" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role">
            <el-option label="学员" value="student" />
            <el-option label="管理员" value="admin" />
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { Check, Close } from '@element-plus/icons-vue'
import { supabase } from '@/lib/supabase'

interface User {
  id?: string
  username: string
  realName: string
  email: string
  position: string
  role: string
  createTime?: string
}

const tableData = ref<User[]>([])
const progressDialogVisible = ref(false)
const progressData = ref<any[]>([])
const currentStudentName = ref('')

const fetchUsers = async () => {
  try {
    const { data, error } = await supabase.rpc('admin_list_profiles')
    if (error) throw error
    tableData.value = (data || []).map((u: any) => ({
      id: u.id,
      username: u.username || '',
      realName: u.name || '',
      email: u.email || '',
      position: u.position || '',
      role: u.role || 'student',
      createTime: u.created_at || ''
    }))
  } catch (e: any) {
    ElMessage.error(e.message || '获取用户列表失败')
  }
}

const viewProgress = async (row: any) => {
  currentStudentName.value = row.realName || row.username
  progressDialogVisible.value = true
  progressData.value = [] // clear old data
  
  try {
    const { data, error } = await supabase.rpc('get_student_progress', { target_user_id: row.id })
    if (error) throw error
    progressData.value = data
  } catch (e: any) {
    ElMessage.error(e.message || '获取进度失败')
  }
}

onMounted(() => {
  fetchUsers()
})

const dialogVisible = ref(false)
const dialogTitle = ref('新增用户')
const form = reactive<User>({
  username: '',
  realName: '',
  email: '',
  position: '',
  role: 'student'
})

const handleAdd = () => {
  dialogTitle.value = '新增用户'
  form.id = undefined
  form.username = ''
  form.realName = ''
  form.email = ''
  form.position = ''
  form.role = 'student'
  dialogVisible.value = true
}

const handleEdit = (row: User) => {
  dialogTitle.value = '编辑用户'
  Object.assign(form, row)
  dialogVisible.value = true
}

const handleDelete = (row: User) => {
  ElMessageBox.confirm(
    '确认彻底删除该用户吗？此操作将清除该用户的所有进度和记录，且不可恢复！',
    '高危操作警告',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      // 1. 尝试调用 RPC 删除 (包括 auth.users 和 profiles)
      const { error } = await supabase.rpc('delete_user_completely', { target_user_id: row.id })
      
      if (error) {
        console.warn('RPC 删除遇到问题，尝试仅删除业务数据', error)
        // 2. 如果 RPC 失败（例如没有权限删 auth.users），则只删 profile
        const { error: profileError } = await supabase.from('profiles').delete().eq('id', row.id)
        if (profileError) throw profileError
        ElMessage.warning('已从业务列表删除，但 Auth 账号可能需手动清理')
      } else {
        ElMessage.success('用户已彻底删除')
      }
      
      fetchUsers()
    } catch (e: any) {
      console.error(e)
      ElMessage.error(e.message || '删除失败')
    }
  })
}

const handleSave = async () => {
  if (!form.username || !form.realName) {
    ElMessage.warning('请填写必填项')
    return
  }
  
  if (form.id) {
    // 编辑
    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: form.realName,
          position: form.position,
          role: form.role
          // username and email are not updatable here to avoid sync issues with auth.users
        })
        .eq('id', form.id)

      if (error) throw error
      ElMessage.success('保存成功')
      fetchUsers() // Refresh list
    } catch (e: any) {
      ElMessage.error(e.message || '保存失败')
    }
  } else {
    // 新增 (Mock only as client cannot create users easily)
    ElMessage.warning('暂不支持在此新增用户，请使用注册页面')
  }
  dialogVisible.value = false
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
</style>
