<script setup lang="ts">
import { NDrawer, NDrawerContent } from 'naive-ui'
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CommandPalette from './CommandPalette.vue'
import SideNav from './SideNav.vue'
import TabBar from './TabBar.vue'
import TopBar from './TopBar.vue'
import { usePreferenceStore } from '@/stores/preference'
import { useTabStore } from '@/stores/tabs'

const route = useRoute()
const preference = usePreferenceStore()
const tabs = useTabStore()
const palette = ref(false)
const mobileOpen = ref(false)
const scroller = ref<HTMLElement | null>(null)

function onKey(event: KeyboardEvent) {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault()
    palette.value = !palette.value
  }
}

onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
watch(() => route.path, () => {
  mobileOpen.value = false
  scroller.value?.scrollTo({ top: 0 })
})
</script>

<template>
  <div class="qa-shell" :data-nav="preference.nav">
    <aside v-if="preference.nav !== 'top'" class="qa-sider" :data-mode="preference.nav" :data-collapsed="String(preference.collapsed)">
      <SideNav />
    </aside>
    <div class="qa-main">
      <TopBar @search="palette = true" @menu="mobileOpen = true" />
      <TabBar v-if="preference.showTabs" />
      <div ref="scroller" class="qa-content">
        <router-view v-slot="{ Component }">
          <keep-alive :include="tabs.cached">
            <component :is="Component" :key="String(route.name)" />
          </keep-alive>
        </router-view>
      </div>
    </div>
    <CommandPalette v-model:show="palette" />
    <n-drawer v-model:show="mobileOpen" placement="left" :width="300">
      <n-drawer-content :native-scrollbar="false" body-content-style="padding: 0; background: #121815;">
        <div class="qa-mobile-nav">
          <SideNav force-classic @navigate="mobileOpen = false" />
        </div>
      </n-drawer-content>
    </n-drawer>
  </div>
</template>
