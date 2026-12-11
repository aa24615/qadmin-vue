<script setup lang="ts">
import { NDataTable, NInput, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { computed, h, onMounted, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Activity } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'loginLogs' })

const preference = usePreferenceStore()
const message = useMessage()
const loading = ref(false)
const keyword = ref('')
const rows = ref<Activity[]>([])
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return rows.value.filter((row) => !query || `${row.actor} ${row.detail}`.toLowerCase().includes(query))
})
const columns: DataTableColumns<Activity> = [
  { title: '时间', key: 'at', width: 170, render: (row) => formatDateTime(row.at) },
  { title: '账号', key: 'actor', width: 140 },
  { title: '内容', key: 'detail' },
  { title: '结果', key: 'result', width: 90, render: (row) => h('span', { style: { color: row.result === 'success' ? 'var(--qa-ok)' : 'var(--qa-danger)' } }, row.result === 'success' ? '成功' : '失败') },
]

async function load() {
  loading.value = true
  try {
    const all = await api.listActivity()
    rows.value = all.filter((item) => item.area === 'session')
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="登录日志" description="只保留会话相关记录，包括登录成功、登录失败和退出。" />
    <article class="qa-card qa-card-pad">
      <div class="qa-filters">
        <n-input v-model:value="keyword" clearable placeholder="搜索账号或内容" style="width: 240px;" />
      </div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: Activity) => row.id" :pagination="{ pageSize: 10 }" :size="preference.compact ? 'small' : 'medium'" />
    </article>
  </section>
</template>
