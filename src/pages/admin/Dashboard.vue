<template>
  <div class="admin-dashboard">
    <h2 class="mb-4">数据总览</h2>
    <el-row :gutter="20">
      <el-col :span="6">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>课程总数</span>
            </div>
          </template>
          <div class="text-3xl font-bold text-primary">{{ metrics.totalCourses }}</div>
          <div class="text-sm text-secondary mt-2">已发布 {{ metrics.publishedCourses }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>课时总数</span>
            </div>
          </template>
          <div class="text-3xl font-bold text-success">{{ metrics.totalLessons }}</div>
          <div class="text-sm text-secondary mt-2">平均每课 {{ metrics.avgLessonsPerCourse }}</div>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card shadow="always">
          <template #header>
            <div class="card-header">
              <span>最近更新</span>
            </div>
          </template>
          <div class="text-3xl font-bold text-warning">{{ metrics.recentUpdatedLessons }}</div>
          <div class="text-sm text-secondary mt-2">24小时内变更</div>
        </el-card>
      </el-col>
    </el-row>

    <h2 class="mt-8 mb-4">最新课程</h2>
    <el-table :data="recentCourses" style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" />
      <el-table-column prop="status" label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.status === 1 ? 'success' : 'info'">
            {{ row.status === 1 ? '已发布' : '草稿' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { supabase } from '@/lib/supabase'

const metrics = ref({
  totalCourses: 0,
  publishedCourses: 0,
  totalLessons: 0,
  avgLessonsPerCourse: 0,
  recentUpdatedLessons: 0
})
const recentCourses = ref<any[]>([])

async function loadMetrics() {
  // Courses
  const { count: totalCourses } = await supabase
    .from('courses')
    .select('*', { count: 'exact', head: true })
  const { count: publishedCourses } = await supabase
    .from('courses')
    .select('*', { count: 'exact', head: true })
    .eq('status', 1)
  // Lessons
  const { count: totalLessons } = await supabase
    .from('lessons')
    .select('*', { count: 'exact', head: true })
  // Recent updated in 24h
  const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
  const { data: updated } = await supabase
    .from('lessons')
    .select('id, created_at')
    .gte('created_at', since)
  metrics.value.totalCourses = totalCourses || 0
  metrics.value.publishedCourses = publishedCourses || 0
  metrics.value.totalLessons = totalLessons || 0
  metrics.value.avgLessonsPerCourse = metrics.value.totalCourses
    ? Number((metrics.value.totalLessons / metrics.value.totalCourses).toFixed(1))
    : 0
  metrics.value.recentUpdatedLessons = (updated || []).length
}

async function loadRecentCourses() {
  const { data, error } = await supabase
    .from('courses')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(8)
  if (!error) {
    recentCourses.value = data || []
  }
}

onMounted(() => {
  loadMetrics()
  loadRecentCourses()
})
</script>

<style scoped>
.text-3xl { font-size: 1.875rem; }
.font-bold { font-weight: 700; }
.text-primary { color: var(--color-primary); }
.text-success { color: var(--color-success); }
.text-warning { color: var(--color-warning); }
.text-secondary { color: var(--color-text-secondary); }
.mt-2 { margin-top: 8px; }
.mt-8 { margin-top: 32px; }
.mb-4 { margin-bottom: 16px; }
</style>
