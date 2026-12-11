<script setup lang="ts">
import { NButton, NCheckbox, NInput } from 'naive-ui'
import { computed, ref, watch } from 'vue'
import AppIcon from '@/components/AppIcon.vue'
import PageHeader from '@/components/PageHeader.vue'
import { visibleModules } from '@/core/modules'
import { readTodos, writeTodos, type TodoItem } from '@/core/todos'
import { useMenuStore } from '@/stores/menu'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'workspace' })

const session = useSessionStore()
const userId = computed(() => session.current?.user.id ?? '')
const draft = ref('')
const items = ref<TodoItem[]>([])
const menu = useMenuStore()
const links = computed(() => visibleModules(session.permissions, menu.hidden).filter((item) => item.path !== '/workspace'))

watch(userId, (id) => {
  items.value = id ? readTodos(id) : []
}, { immediate: true })

watch(items, (value) => {
  if (userId.value) writeTodos(userId.value, value)
}, { deep: true })

function add() {
  const text = draft.value.trim()
  if (!text) return
  items.value.unshift({ id: crypto.randomUUID(), text: text.slice(0, 80), done: false })
  draft.value = ''
}

function remove(id: string) {
  items.value = items.value.filter((item) => item.id !== id)
}
</script>

<template>
  <section class="qa-page">
    <PageHeader title="个人工作台" :description="`${session.current?.user.name ?? ''}，把今天要处理的事放在这里。`" />
    <div class="qa-grid-2">
      <article class="qa-card qa-card-pad">
        <h2 class="qa-section-title">待办</h2>
        <form class="qa-filters" @submit.prevent="add">
          <n-input v-model:value="draft" placeholder="写下一件要做的事" maxlength="80" @keyup.enter="add" />
          <n-button type="primary" attr-type="submit">添加</n-button>
        </form>
        <p v-if="items.length === 0" class="qa-muted">还没有待办。这些内容只保存在当前浏览器。</p>
        <div v-for="item in items" :key="item.id" style="display: flex; align-items: center; gap: 8px; padding: 8px 0; border-top: 1px solid var(--qa-line);">
          <n-checkbox v-model:checked="item.done" />
          <span :style="{ flex: 1, textDecoration: item.done ? 'line-through' : 'none' }">{{ item.text }}</span>
          <n-button text @click="remove(item.id)">删除</n-button>
        </div>
      </article>
      <article class="qa-card qa-card-pad">
        <h2 class="qa-section-title">常用入口</h2>
        <router-link v-for="item in links" :key="item.path" :to="item.path" class="qa-nav-link" style="color: var(--qa-text); padding-left: 0;">
          <AppIcon :name="item.icon" />
          <span>
            <strong>{{ item.title }}</strong>
            <small class="qa-muted" style="display: block;">{{ item.description }}</small>
          </span>
        </router-link>
      </article>
    </div>
  </section>
</template>
