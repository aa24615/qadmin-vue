<script setup lang="ts">
import { NButton, NTag, useMessage } from 'naive-ui'
import { computed, onMounted, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type InboxMessage } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'

defineOptions({ name: 'inbox' })

const message = useMessage()
const loading = ref(false)
const rows = ref<InboxMessage[]>([])
const unread = computed(() => rows.value.filter((item) => !item.read).length)

async function load() {
  loading.value = true
  try { rows.value = await api.listInbox() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
async function mark(id: string) {
  try { await api.markInbox(id); await load() } catch (reason) { message.error(errorMessage(reason)) }
}
async function markAll() {
  try { await api.markAllInbox(); message.success('已全部标为已读'); await load() } catch (reason) { message.error(errorMessage(reason)) }
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="消息" :description="unread ? `还有 ${unread} 条未读。` : '没有未读消息。'">
      <template #actions><n-button :disabled="unread === 0" @click="markAll">全部已读</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <p v-if="!loading && rows.length === 0" class="qa-muted">还没有发给你的消息。</p>
      <div v-for="item in rows" :key="item.id" style="display: flex; gap: 12px; justify-content: space-between; align-items: flex-start; padding: 12px 0; border-top: 1px solid var(--qa-line);">
        <div>
          <strong>{{ item.title }}</strong>
          <n-tag v-if="!item.read" size="small" type="warning" :bordered="false" style="margin-left: 8px;">未读</n-tag>
          <p class="qa-muted" style="margin: 4px 0 0;">{{ item.body }}</p>
          <small class="qa-muted">{{ formatDateTime(item.at) }}</small>
        </div>
        <n-button v-if="!item.read" text type="primary" @click="mark(item.id)">标为已读</n-button>
      </div>
    </article>
  </section>
</template>
