<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { copies, resolveTitle } from '@/core/i18n'
import { usePreferenceStore } from '@/stores/preference'
import { useTabStore, type TabItem } from '@/stores/tabs'

const route = useRoute()
const router = useRouter()
const tabs = useTabStore()
const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])
const menu = ref<{ x: number; y: number; tab: TabItem } | null>(null)

function openMenu(event: MouseEvent, tab: TabItem) {
  menu.value = { x: Math.min(event.clientX, window.innerWidth - 160), y: event.clientY, tab }
}

function closeMenu() {
  menu.value = null
}

function labelOf(tab: TabItem) {
  return resolveTitle(preference.locale, tab.name, tab.title)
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
      <button type="button" @click="go(tab.path)">{{ labelOf(tab) }}</button>
      <i v-if="!tab.affix" role="button" :aria-label="copy.tabs.close" @click="go(tabs.close(tab.path))">×</i>
    </div>
    <div v-if="menu" class="qa-tab-menu" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }" @click.stop>
      <button type="button" @click="refresh">{{ copy.tabs.refresh }}</button>
      <button type="button" :disabled="menu.tab.affix" @click="go(tabs.close(menu.tab.path))">{{ copy.tabs.closeOne }}</button>
      <button type="button" @click="tabs.closeOthers(menu.tab.path); closeMenu()">{{ copy.tabs.closeOthers }}</button>
      <button type="button" @click="go(tabs.closeAll())">{{ copy.tabs.closeAll }}</button>
    </div>
  </div>
</template>
