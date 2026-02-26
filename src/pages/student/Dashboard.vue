<template>
  <div class="dashboard-container">
    <div class="mb-8 animate-fade-in">
      <h2 class="text-3xl font-bold text-gradient mb-2">我的课程</h2>
      <p class="text-gray-500">继续您的学习之旅，探索更多知识。</p>
    </div>
    
    <el-row :gutter="24">
      <el-col 
        :xs="24" :sm="12" :md="8" 
        v-for="(course, index) in courses" 
        :key="course.id"
        class="mb-6"
      >
        <div 
          class="course-card glass-effect card-hover" 
          @click="goToCourse(course.id)"
          :style="{ animationDelay: `${index * 100}ms` }"
        >
          <div class="cover-image">
            <div class="cover-overlay"></div>
            <div class="course-badge">进行中</div>
          </div>
          <div class="p-5">
            <h3 class="text-xl font-bold mb-2 text-gray-800 line-clamp-1">{{ course.title }}</h3>
            <p class="text-secondary text-sm mb-4 line-clamp-2 h-10">{{ course.desc }}</p>
            <div class="flex items-center justify-between mb-2">
              <span class="text-xs text-gray-400">学习进度</span>
              <span class="text-xs font-bold text-primary">{{ course.progress }}%</span>
            </div>
            <el-progress 
              :percentage="course.progress" 
              :color="customColors" 
              :stroke-width="8" 
              striped 
              striped-flow
            />
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const courses = ref([
  { id: 1, title: '居家水光工厂培训课程', desc: '全方位掌握产品知识、话术与实操技巧，提升专业服务能力。', progress: 0 },
  // Duplicate for visual effect
  { id: 2, title: '高级皮肤管理进阶', desc: '深入了解皮肤生理学，掌握问题性皮肤的诊断与治疗方案。', progress: 35 },
  { id: 3, title: '美业门店运营实战', desc: '从选址装修到团队管理，打造高盈利的现代化美业门店。', progress: 12 }
])

const customColors = [
  { color: '#f56c6c', percentage: 20 },
  { color: '#e6a23c', percentage: 40 },
  { color: '#5cb87a', percentage: 60 },
  { color: '#1989fa', percentage: 80 },
  { color: '#6f7ad3', percentage: 100 },
]

const goToCourse = (id: number) => {
  // Demo redirect to id 1 always for now as it has data
  router.push(`/student/course/1`)
}
</script>

<style scoped>
.dashboard-container {
  padding-bottom: 40px;
}

.course-card {
  cursor: pointer;
  border-radius: var(--border-radius-large);
  overflow: hidden;
  background: white;
  animation: slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.cover-image {
  height: 180px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  overflow: hidden;
}

.cover-image::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: radial-gradient(circle at 20% 80%, rgba(255,255,255,0.2) 0%, transparent 40%);
}

.course-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  background: rgba(255, 255, 255, 0.9);
  color: var(--color-primary);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.p-5 { padding: 20px; }
.text-secondary { color: var(--color-text-secondary); }
.text-sm { font-size: 0.875rem; }
.mb-4 { margin-bottom: 16px; }
.mb-8 { margin-bottom: 32px; }
.mb-2 { margin-bottom: 8px; }
.text-3xl { font-size: 1.875rem; }
.font-bold { font-weight: 700; }
.text-gray-500 { color: #64748b; }
.text-gray-400 { color: #94a3b8; }
.text-gray-800 { color: #1e293b; }
.flex { display: flex; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }

.line-clamp-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

@keyframes slideUp {
  from { opacity: 0; transform: translateY(20px); }
  to { opacity: 1; transform: translateY(0); }
}
</style>
