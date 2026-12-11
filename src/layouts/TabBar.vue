<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useTabStore, type TabItem } from '@/stores/tabs'

const route = useRoute()
const router = useRouter()
const tabs = useTabStore()
const menu = ref<{ x: number; y: number; tab: TabItem } | null>(null)

function openMenu(event: MouseEvent, tab: TabItem) {
  menu.value = { x: Math.min(event.clientX, window.innerWidth - 150), y: event.clientY, tab }
}

function closeMenu() {
  menu.value = null
}

async function go(path: string | null) {
  closeMenu()
  if (path && path !== route.path) await router.push(path)
}

async function refresh() {
  const name = menu.value?.tab.name
  closeMenu()
  if (name) await tabs.refresh(name)
}

window.addEventListener('click', closeMenu)
onBeforeUnmount(() => window.removeEventListener('click', closeMenu))
</script>

<template>
  <div class="qa-tabs">
    <div v-for="tab in tabs.items" :key="tab.path" class="qa-tab" :class="{ active: tab.path === route.path }" @contextmenu.prevent="openMenu($event, tab)">
      <button type="button" @click="go(tab.path)">{{ tab.title }}</button>
      <i v-if="!tab.affix" role="button" aria-label="关闭页签" @click="go(tabs.close(tab.path))">×</i>
    </div>
    <div v-if="menu" class="qa-tab-menu" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }" @click.stop>
      <button type="button" @click="refresh">刷新</button>
      <button type="button" :disabled="menu.tab.affix" @click="go(tabs.close(menu.tab.path))">关闭</button>
      <button type="button" @click="tabs.closeOthers(menu.tab.path); closeMenu()">关闭其他</button>
      <button type="button" @click="go(tabs.closeAll())">关闭全部</button>
    </div>
  </div>
</template>
