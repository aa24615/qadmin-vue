<script setup lang="ts">
import { NDropdown } from 'naive-ui'
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { api } from '@/api'
import AppIcon from '@/components/AppIcon.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { groupMeta, moduleByPath, visibleModules } from '@/core/modules'
import { leaveWorkspace } from '@/router'
import { useMenuStore } from '@/stores/menu'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'
import { useTabStore } from '@/stores/tabs'

const emit = defineEmits<{ search: []; menu: [] }>()
const route = useRoute()
const router = useRouter()
const preference = usePreferenceStore()
const session = useSessionStore()
const menu = useMenuStore()
const tabs = useTabStore()
const shortcut = computed(() => (navigator.userAgent.includes('Mac') ? '⌘K' : 'Ctrl K'))
const current = computed(() => moduleByPath(route.path))
const links = computed(() => visibleModules(session.permissions, menu.hidden))
const unread = ref(0)
const fullscreen = ref(Boolean(document.fullscreenElement))
const options = [
  { label: '个人中心', key: 'profile' },
  { label: '界面偏好', key: 'preferences' },
  { label: '退出登录', key: 'logout' },
]

async function refreshUnread() {
  try {
    unread.value = (await api.listInbox()).filter((item) => !item.read).length
  } catch {
    unread.value = 0
  }
}

function toggleFullscreen() {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void document.documentElement.requestFullscreen()
  fullscreen.value = !document.fullscreenElement
}

async function onUser(key: string | number) {
  if (key === 'profile') {
    await router.push('/account/profile')
    return
  }
  if (key === 'preferences') {
    preference.drawerOpen = true
    return
  }
  await session.logout()
  leaveWorkspace()
  await router.replace('/login')
}

onMounted(refreshUnread)
watch(() => route.path, refreshUnread)
</script>

<template>
  <header class="qa-topbar">
    <button class="qa-icon-btn qa-only-mobile" type="button" aria-label="打开菜单" @click="emit('menu')">
      <AppIcon name="menu" />
    </button>
    <button
      v-if="preference.nav !== 'top'"
      class="qa-icon-btn"
      type="button"
      :aria-label="preference.collapsed ? '展开导航' : '收起导航'"
      @click="preference.collapsed = !preference.collapsed"
    >
      {{ preference.collapsed ? '›' : '‹' }}
    </button>
    <div class="qa-crumb">
      <span v-if="current">{{ groupMeta[current.group].label }} /</span>
      <b>{{ current?.title || route.meta.title || 'QAdmin' }}</b>
    </div>
    <nav v-if="preference.nav === 'top'" class="qa-top-links">
      <router-link v-for="item in links" :key="item.path" :to="item.path">{{ item.title }}</router-link>
    </nav>
    <button class="qa-search" type="button" @click="emit('search')">
      <AppIcon name="search" :size="16" />
      <span>搜索功能</span>
      <kbd>{{ shortcut }}</kbd>
    </button>
    <button class="qa-icon-btn" type="button" aria-label="刷新当前页" @click="tabs.refresh(String(route.name))">
      <AppIcon name="refresh" />
    </button>
    <button class="qa-icon-btn" type="button" aria-label="切换全屏" @click="toggleFullscreen">
      <AppIcon :name="fullscreen ? 'contract' : 'expand'" />
    </button>
    <button class="qa-icon-btn" type="button" aria-label="锁屏" @click="preference.locked = true">
      <AppIcon name="lock" />
    </button>
    <button class="qa-icon-btn" type="button" aria-label="打开消息" @click="router.push('/inbox')">
      <AppIcon name="mail" />
      <i v-if="unread" class="qa-dot">{{ unread > 9 ? '9+' : unread }}</i>
    </button>
    <button class="qa-icon-btn" type="button" aria-label="界面设置" @click="preference.drawerOpen = true">
      <AppIcon name="settings" />
    </button>
    <button class="qa-icon-btn" type="button" aria-label="切换明暗" @click="preference.toggleTheme()">
      <AppIcon :name="preference.isDark ? 'sun' : 'moon'" />
    </button>
    <n-dropdown trigger="click" :options="options" @select="onUser">
      <button class="qa-user" type="button">
        <UserAvatar :name="session.current?.user.name || '用'" />
        <span>
          <strong>{{ session.current?.user.name }}</strong>
          <small>{{ session.current?.role.name }}</small>
        </span>
      </button>
    </n-dropdown>
  </header>
</template>
