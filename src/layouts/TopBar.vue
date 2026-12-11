<script setup lang="ts">
import { NDropdown } from 'naive-ui'
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { groupMeta, moduleByPath, visibleModules } from '@/core/modules'
import { leaveWorkspace } from '@/router'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const emit = defineEmits<{ search: []; menu: [] }>()
const route = useRoute()
const router = useRouter()
const preference = usePreferenceStore()
const session = useSessionStore()
const shortcut = computed(() => (navigator.userAgent.includes('Mac') ? '⌘K' : 'Ctrl K'))
const current = computed(() => moduleByPath(route.path))
const links = computed(() => visibleModules(session.permissions))
const options = [
  { label: '界面偏好', key: 'preferences' },
  { label: '退出登录', key: 'logout' },
]

async function onUser(key: string | number) {
  if (key === 'preferences') {
    await router.push('/account/preferences')
    return
  }
  await session.logout()
  leaveWorkspace()
  await router.replace('/login')
}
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
