<template>
  <div class="invite-manage">
    <div class="header flex items-center justify-between mb-4">
      <h2 class="text-xl font-bold">邀请码管理</h2>
      <el-button type="primary" @click="fetchData">刷新</el-button>
    </div>

    <el-alert
      v-if="showGuide"
      title="需要在数据库中创建邀请码表"
      type="warning"
      :closable="false"
      class="mb-4"
      description="请点击复制 SQL，然后前往 Supabase 控制台的 SQL Editor 执行一次后再刷新本页。"
      show-icon
    >
      <template #default>
        <div class="flex gap-2 mt-2">
          <el-button size="small" type="primary" @click="copySQL">复制 SQL</el-button>
          <a :href="sqlEditorUrl" target="_blank">
            <el-button size="small" type="success">打开 Supabase SQL Editor</el-button>
          </a>
        </div>
      </template>
    </el-alert>

    <el-card class="mb-4">
      <template #header>
        <div class="flex items-center justify-between">
          <span class="font-bold">当前邀请码设置</span>
          <el-tag type="info" v-if="!loaded">未初始化</el-tag>
        </div>
      </template>

      <el-form label-width="100px" :model="form">
        <el-form-item label="启用注册">
          <el-switch v-model="form.active" />
        </el-form-item>
        <el-form-item label="邀请码">
          <el-input v-model="form.invite_code" placeholder="请输入邀请码" />
        </el-form-item>
        <el-form-item label="最近更新时间">
          <el-text type="info">{{ setting?.updated_at ? new Date(setting.updated_at).toLocaleString() : '-' }}</el-text>
        </el-form-item>
      </el-form>

      <div class="flex gap-2">
        <el-button type="primary" @click="handleSave" :loading="saving">保存设置</el-button>
        <el-button @click="handleInit" v-if="!loaded">初始化默认邀请码</el-button>
      </div>
    </el-card>

    <el-alert
      title="说明"
      type="info"
      description="注册时需要输入正确的邀请码；你可以在此切换是否开放注册以及调整邀请码。"
      show-icon
    />
  </div>
  </template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getInviteSetting, updateInviteSetting } from '@/api/invite'
import { supabase } from '@/lib/supabase'

const setting = ref<any>(null)
const loaded = ref(false)
const saving = ref(false)
const showGuide = ref(false)

const form = ref({ invite_code: '', active: true })

const projectRef = computed(() => {
  try {
    const url = (supabase as any).supabaseUrl || (supabase as any)._supabaseUrl || ''
    const host = new URL(url).host // e.g. uifjvtgjioemplshumww.supabase.co
    const ref = host.split('.')[0]
    return ref
  } catch { return '' }
})
const sqlEditorUrl = computed(() => projectRef.value ? `https://supabase.com/dashboard/project/${projectRef.value}/sql/new` : 'https://supabase.com/dashboard')

const initSQL = `
-- 创建邀请码表与策略
create table if not exists public.invite_settings (
  id int primary key default 1,
  invite_code text not null,
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
alter table public.invite_settings enable row level security;
drop policy if exists "anon can read active invite" on public.invite_settings;
create policy "anon can read active invite"
on public.invite_settings for select
to anon
using (active = true);
drop policy if exists "authenticated can read invite" on public.invite_settings;
create policy "authenticated can read invite"
on public.invite_settings for select
to authenticated
using (true);
drop policy if exists "admin can update invite" on public.invite_settings;
create policy "admin can update invite"
on public.invite_settings for update
to authenticated
using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'))
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
drop policy if exists "admin can insert invite" on public.invite_settings;
create policy "admin can insert invite"
on public.invite_settings for insert
to authenticated
with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'admin'));
insert into public.invite_settings (id, invite_code, active)
values (1, 'JIDA-2025', true)
on conflict (id) do nothing;
`.trim()

const fetchData = async () => {
  loaded.value = false
  try {
    const s = await getInviteSetting()
    if (s) {
      setting.value = s
      form.value.invite_code = s.invite_code
      form.value.active = s.active
      loaded.value = true
    } else {
      setting.value = null
      loaded.value = false
      showGuide.value = true
    }
  } catch (e) {
    showGuide.value = true
    ElMessage.error('加载失败：可能尚未在数据库中创建邀请码表')
  }
}

const handleInit = async () => {
  try {
    const { error } = await supabase
      .from('invite_settings')
      .upsert({ id: 1, invite_code: 'JIDA-2025', active: true }, { onConflict: 'id' })
    if (error) throw error
    ElMessage.success('已初始化默认邀请码')
    fetchData()
  } catch (e:any) {
    ElMessage.error(e.message || '初始化失败')
  }
}

const handleSave = async () => {
  if (!form.value.invite_code) {
    ElMessage.warning('请输入邀请码')
    return
  }
  saving.value = true
  try {
    await updateInviteSetting({ invite_code: form.value.invite_code, active: form.value.active })
    ElMessage.success('保存成功')
    fetchData()
  } catch (e:any) {
    const msg = e?.message || ''
    if (msg.includes('schema cache') || msg.includes('Could not find the table')) {
      showGuide.value = true
      ElMessage.error('保存失败：数据库未创建邀请码表，请按提示初始化后再试')
    } else {
      ElMessage.error(msg || '保存失败')
    }
  } finally {
    saving.value = false
  }
}

fetchData()

async function copySQL() {
  try {
    await navigator.clipboard.writeText(initSQL)
    ElMessage.success('SQL 已复制')
  } catch {
    ElMessage.error('复制失败，请手动全选复制')
  }
}
</script>

<style scoped>
.mb-4 { margin-bottom: 16px; }
.gap-2 { gap: 8px; }
.flex { display: flex; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.text-xl { font-size: 1.25rem; }
.font-bold { font-weight: 700; }
</style>
