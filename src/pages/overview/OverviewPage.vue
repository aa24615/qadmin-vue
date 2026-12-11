<script setup lang="ts">
import { NButton, NSpin } from 'naive-ui'
import { computed, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { api } from '@/api'
import { activityAreas, errorMessage, type Activity, type DashboardData, type DashboardRange } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import TrendChart from '@/components/TrendChart.vue'
import { formatDateTime, formatNumber, formatPercent, percentDelta } from '@/core/format'
import { hasPermission, permissions } from '@/core/permission'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'overview' })

const session = useSessionStore()
const range = ref<DashboardRange>(7)
const data = ref<DashboardData | null>(null)
const activities = ref<Activity[]>([])
const loading = ref(false)
const error = ref('')
const canAudit = computed(() => hasPermission(session.permissions, permissions.auditRead))
const visits = computed(() => data.value?.trend.reduce((sum, item) => sum + item.visits, 0) ?? 0)
const requests = computed(() => data.value?.trend.reduce((sum, item) => sum + item.requests, 0) ?? 0)
const failed = computed(() => data.value?.trend.reduce((sum, item) => sum + item.failed, 0) ?? 0)
const delta = computed(() => formatPercent(percentDelta(visits.value, data.value?.previousVisits ?? 0)))
const maxSource = computed(() => Math.max(...(data.value?.sources.map((item) => item.visits) ?? [1]), 1))

async function load() {
  loading.value = true
  error.value = ''
  try {
    data.value = await api.getDashboard(range.value)
    activities.value = canAudit.value ? (await api.listActivity()).slice(0, 5) : []
  } catch (reason) {
    error.value = errorMessage(reason)
  } finally {
    loading.value = false
  }
}

onMounted(load)
watch(range, load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="运营概览" description="看这段时间的访问、请求，以及现在有多少人可以登录。">
      <template #actions>
        <n-button :type="range === 7 ? 'primary' : 'default'" @click="range = 7">近 7 天</n-button>
        <n-button :type="range === 30 ? 'primary' : 'default'" @click="range = 30">近 30 天</n-button>
      </template>
    </PageHeader>
    <n-spin :show="loading">
      <p v-if="error" style="color: var(--qa-danger);">{{ error }}</p>
      <template v-else-if="data">
        <div class="qa-grid-4">
          <article class="qa-card qa-stat"><p>访问</p><strong>{{ formatNumber(visits) }}</strong><small>较前一周期 {{ delta }}</small></article>
          <article class="qa-card qa-stat"><p>请求</p><strong>{{ formatNumber(requests) }}</strong><small>按访问量估算的后台请求</small></article>
          <article class="qa-card qa-stat"><p>失败</p><strong>{{ formatNumber(failed) }}</strong><small>登录失败和被拒绝的请求</small></article>
          <article class="qa-card qa-stat"><p>成员</p><strong>{{ data.enabledUsers }}</strong><small>启用 {{ data.enabledUsers }} / 共 {{ data.totalUsers }}</small></article>
        </div>
        <div class="qa-grid-2">
          <article class="qa-card qa-card-pad">
            <h2 class="qa-section-title">访问趋势</h2>
            <TrendChart :points="data.trend.map((item) => ({ date: item.date, value: item.visits }))" />
          </article>
          <article class="qa-card qa-card-pad">
            <h2 class="qa-section-title">来源</h2>
            <div v-for="source in data.sources" :key="source.name" style="display: grid; grid-template-columns: 72px 1fr auto; gap: 8px; align-items: center; margin-top: 12px;">
              <span>{{ source.name }}</span>
              <div style="height: 8px; border-radius: 99px; background: var(--qa-line);">
                <div :style="{ width: `${(source.visits / maxSource) * 100}%`, height: '8px', borderRadius: '99px', background: 'var(--qa-primary)' }" />
              </div>
              <span>{{ formatNumber(source.visits) }}</span>
            </div>
          </article>
        </div>
        <article v-if="canAudit" class="qa-card qa-card-pad">
          <div class="qa-page-head" style="margin-bottom: 8px;">
            <h2 class="qa-section-title">最近动态</h2>
            <RouterLink to="/system/audit">查看日志</RouterLink>
          </div>
          <div v-for="item in activities" :key="item.id" style="display: flex; justify-content: space-between; gap: 12px; padding: 8px 0; border-top: 1px solid var(--qa-line);">
            <span>{{ item.detail }}</span>
            <small class="qa-muted">{{ item.actor }} · {{ activityAreas[item.area] }} · {{ formatDateTime(item.at) }}</small>
          </div>
        </article>
      </template>
    </n-spin>
  </section>
</template>
