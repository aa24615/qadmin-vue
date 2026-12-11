<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import BrandMark from '@/components/BrandMark.vue'
import { groupedModules, landingPath, visibleModules } from '@/core/modules'
import { useMenuStore } from '@/stores/menu'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const props = defineProps<{ forceClassic?: boolean }>()
const emit = defineEmits<{ navigate: [] }>()
const route = useRoute()
const router = useRouter()
const preference = usePreferenceStore()
const session = useSessionStore()

const menu = useMenuStore()
const groups = computed(() => groupedModules(visibleModules(session.permissions, menu.hidden)))
const mode = computed(() => (props.forceClassic ? 'classic' : preference.nav === 'top' ? 'classic' : preference.nav))
const collapsed = computed(() => (props.forceClassic ? false : preference.collapsed))
const activeGroup = computed(() => groups.value.find((group) => group.items.some((item) => item.path === route.path)) ?? groups.value[0])

function openGroup(path?: string) {
  preference.collapsed = false
  if (path && route.path !== path) void router.push(path)
  emit('navigate')
}
</script>

<template>
  <template v-if="mode === 'rail'">
  <div class="qa-rail">
    <button class="qa-mark-btn" type="button" aria-label="回到概览" @click="openGroup(landingPath(session.permissions))">
      <BrandMark :size="36" />
    </button>
    <button
      v-for="group in groups"
      :key="group.key"
      type="button"
      class="qa-rail-btn"
      :class="{ active: group.key === activeGroup?.key }"
      @click="openGroup(group.items[0]?.path)"
    >
      <AppIcon v-if="group.items[0]" :name="group.items[0].icon" />
      <small>{{ group.short }}</small>
    </button>
  </div>
  <div v-if="mode === 'rail' && !collapsed" class="qa-panel">
    <header>
      <strong>{{ activeGroup?.label }}</strong>
      <button class="qa-fold" type="button" aria-label="收起菜单" @click="preference.collapsed = true">‹</button>
    </header>
    <nav @click="emit('navigate')">
      <router-link v-for="item in activeGroup?.items ?? []" :key="item.path" :to="item.path" class="qa-nav-link">
        <AppIcon :name="item.icon" :size="16" />
        <span>{{ item.title }}</span>
      </router-link>
    </nav>
  </div>
  </template>
  <div v-else class="qa-classic">
    <div class="qa-classic-head">
      <router-link class="qa-brand" :to="landingPath(session.permissions)" @click="emit('navigate')">
        <BrandMark :size="32" />
        <span v-if="!collapsed" class="qa-brand-copy"><strong>QAdmin</strong><small>后台管理</small></span>
      </router-link>
      <button v-if="!forceClassic" class="qa-fold" type="button" :aria-label="collapsed ? '展开菜单' : '收起菜单'" @click="preference.collapsed = !preference.collapsed">
        {{ collapsed ? '›' : '‹' }}
      </button>
    </div>
    <nav @click="emit('navigate')">
      <template v-for="group in groups" :key="group.key">
        <div v-if="!collapsed" class="qa-group-label">{{ group.label }}</div>
        <router-link v-for="item in group.items" :key="item.path" :to="item.path" class="qa-nav-link" :title="item.title">
          <AppIcon :name="item.icon" :size="16" />
          <span v-if="!collapsed">{{ item.title }}</span>
        </router-link>
      </template>
    </nav>
  </div>
</template>
