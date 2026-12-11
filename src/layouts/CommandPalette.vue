<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import { copies, moduleHaystack, moduleTitle } from '@/core/i18n'
import { visibleModules } from '@/core/modules'
import { useMenuStore } from '@/stores/menu'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const show = defineModel<boolean>('show', { required: true })
const router = useRouter()
const session = useSessionStore()
const menu = useMenuStore()
const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])
const keyword = ref('')
const index = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)
const results = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return visibleModules(session.permissions, menu.hidden).filter((item) => moduleHaystack(item.name, item.description, item.path).includes(query))
})

watch(results, (list) => {
  if (index.value >= list.length) index.value = 0
})

watch(show, async (open) => {
  if (!open) return
  keyword.value = ''
  index.value = 0
  await nextTick()
  inputRef.value?.focus()
})

async function go(path: string) {
  show.value = false
  await router.push(path)
}

function onKey(event: KeyboardEvent) {
  if (!show.value) return
  if (event.key === 'Escape') {
    event.preventDefault()
    show.value = false
  } else if (event.key === 'ArrowDown') {
    event.preventDefault()
    index.value = Math.min(index.value + 1, results.value.length - 1)
  } else if (event.key === 'ArrowUp') {
    event.preventDefault()
    index.value = Math.max(index.value - 1, 0)
  } else if (event.key === 'Enter') {
    event.preventDefault()
    const item = results.value[index.value]
    if (item) void go(item.path)
  }
}
</script>

<template>
  <div v-if="show" class="qa-palette">
    <div class="qa-palette-scrim" @click="show = false" />
    <div class="qa-palette-panel" role="dialog" :aria-label="copy.palette.label">
      <input ref="inputRef" v-model="keyword" :placeholder="copy.palette.placeholder" autocomplete="off" @keydown="onKey" />
      <p v-if="results.length === 0" class="qa-muted" style="padding: 0 18px 16px;">{{ copy.palette.empty }}</p>
      <ul v-else>
        <li v-for="(item, itemIndex) in results" :key="item.path" :class="{ active: itemIndex === index }">
          <button type="button" @click="go(item.path)">
            <AppIcon :name="item.icon" />
            <span>
              <strong>{{ moduleTitle(preference.locale, item.name) }}</strong>
              <small style="display: block;">{{ item.path }}</small>
            </span>
          </button>
        </li>
      </ul>
      <footer>{{ copy.palette.hint }}</footer>
    </div>
  </div>
</template>
