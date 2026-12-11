<script setup lang="ts">
import { NButton, NDataTable, NInput, NSelect, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { computed, h, onMounted, ref } from 'vue'
import { api } from '@/api'
import { activityAreas, errorMessage, type Activity, type ActivityArea } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { toCsv, downloadText } from '@/core/csv'
import { formatDateTime } from '@/core/format'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'audit' })

const preference = usePreferenceStore()
const message = useMessage()
const loading = ref(false)
const rows = ref<Activity[]>([])
const keyword = ref('')
const area = ref<'all' | ActivityArea>('all')
const result = ref<'all' | Activity['result']>('all')
const filtered = computed(() => rows.value.filter((row) => {
  const query = keyword.value.trim().toLowerCase()
  const matched = !query || `${row.actor} ${row.detail}`.toLowerCase().includes(query)
  return matched && (area.value === 'all' || row.area === area.value) && (result.value === 'all' || row.result === result.value)
}))
const areaOptions = computed(() => [
  { label: '全部范围', value: 'all' },
  ...Object.entries(activityAreas).map(([value, label]) => ({ label, value })),
])
const columns: DataTableColumns<Activity> = [
  { title: '时间', key: 'at', width: 170, render: (row) => formatDateTime(row.at) },
  { title: '操作者', key: 'actor', width: 120 },
  { title: '范围', key: 'area', width: 90, render: (row) => activityAreas[row.area] },
  { title: '内容', key: 'detail' },
  { title: '结果', key: 'result', width: 90, render: (row) => h('span', { style: { color: row.result === 'success' ? 'var(--qa-ok)' : 'var(--qa-danger)' } }, row.result === 'success' ? '成功' : '失败') },
]

async function load() {
  loading.value = true
  try {
    rows.value = await api.listActivity()
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    loading.value = false
  }
}

function exportCsv() {
  const body = filtered.value.map((row) => [formatDateTime(row.at), row.actor, activityAreas[row.area], row.detail, row.result === 'success' ? '成功' : '失败'])
  downloadText(`qadmin-audit.csv`, toCsv([['时间', '操作者', '范围', '内容', '结果'], ...body]))
}

onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="操作日志" description="这里保留最近的登录和业务变更。筛选只作用于当前列表。">
      <template #actions>
        <n-button @click="exportCsv">导出 CSV</n-button>
      </template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters">
        <n-input v-model:value="keyword" clearable placeholder="搜索操作者或内容" style="width: 220px;" />
        <n-select v-model:value="area" style="width: 150px;" :options="areaOptions" />
        <n-select v-model:value="result" style="width: 140px;" :options="[{ label: '全部结果', value: 'all' }, { label: '成功', value: 'success' }, { label: '失败', value: 'failure' }]" />
      </div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: Activity) => row.id" :pagination="{ pageSize: 10 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="760" />
    </article>
  </section>
</template>
