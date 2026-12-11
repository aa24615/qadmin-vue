<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppIcon from '@/components/AppIcon.vue'
import BrandMark from '@/components/BrandMark.vue'
import { copies, moduleTitle } from '@/core/i18n'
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
const copy = computed(() => copies[preference.locale])
const groups = computed(() => groupedModules(visibleModules(session.permissions, menu.hidden)))
const mode = computed(() => (props.forceClassic ? 'classic' : preference.nav === 'top' ? 'classic' : preference.nav))
const collapsed = computed(() => (props.forceClassic ? false : preference.collapsed))
const activeGroup = computed(() => groups.value.find((group) => group.items.some((item) => item.path === route.path)) ?? groups.value[0])

function openGroup(path?: string) {
  preference.collapsed = false
  if (path && route.path !== path) void router.push(path)
  emit('navigate')
}

function titleOf(name: string) {
  return moduleTitle(preference.locale, name)
}
</script>

<template>
  <template v-if="mode === 'rail'">
  <div class="qa-rail">
    <button class="qa-mark-btn" type="button" :aria-label="copy.shell.home" @click="openGroup(landingPath(session.permissions))">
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
      <small>{{ copy.nav.groups[group.key].short }}</small>
    </button>
  </div>
  <div v-if="mode === 'rail' && !collapsed" class="qa-panel">
    <header>
      <strong>{{ activeGroup ? copy.nav.groups[activeGroup.key].label : '' }}</strong>
      <button class="qa-fold" type="button" :aria-label="copy.shell.collapseMenu" @click="preference.collapsed = true">‹</button>
    </header>
    <nav @click="emit('navigate')">
      <router-link v-for="item in activeGroup?.items ?? []" :key="item.path" :to="item.path" class="qa-nav-link">
        <AppIcon :name="item.icon" :size="16" />
        <span>{{ titleOf(item.name) }}</span>
      </router-link>
    </nav>
  </div>
  </template>
  <div v-else class="qa-classic">
    <div class="qa-classic-head">
      <router-link class="qa-brand" :to="landingPath(session.permissions)" @click="emit('navigate')">
        <BrandMark :size="32" />
        <span v-if="!collapsed" class="qa-brand-copy"><strong>QAdmin</strong><small>{{ copy.brand.subtitle }}</small></span>
      </router-link>
      <button v-if="!forceClassic" class="qa-fold" type="button" :aria-label="collapsed ? copy.shell.expandMenu : copy.shell.collapseMenu" @click="preference.collapsed = !preference.collapsed">
        {{ collapsed ? '›' : '‹' }}
      </button>
    </div>
    <nav @click="emit('navigate')">
      <template v-for="group in groups" :key="group.key">
        <div v-if="!collapsed" class="qa-group-label">{{ copy.nav.groups[group.key].label }}</div>
        <router-link v-for="item in group.items" :key="item.path" :to="item.path" class="qa-nav-link" :title="titleOf(item.name)">
          <AppIcon :name="item.icon" :size="16" />
          <span v-if="!collapsed">{{ titleOf(item.name) }}</span>
        </router-link>
      </template>
    </nav>
  </div>
</template>
