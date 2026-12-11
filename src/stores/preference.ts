import { defineStore } from 'pinia'
import { computed, ref, watch } from 'vue'
import { applyTheme, primaryHex, type Appearance, type NavMode, type PrimaryId } from '@/core/theme'

const key = 'qadmin-vue.prefs'

interface PreferenceState {
  appearance: Appearance
  primary: PrimaryId
  nav: NavMode
  collapsed: boolean
  showTabs: boolean
  compact: boolean
  watermark: boolean
}

const defaults: PreferenceState = {
  appearance: 'system',
  primary: 'celadon',
  nav: 'rail',
  collapsed: false,
  showTabs: true,
  compact: false,
  watermark: false,
}

function load(): PreferenceState {
  try {
    const parsed = JSON.parse(localStorage.getItem(key) || '') as Partial<PreferenceState>
    return { ...defaults, ...parsed }
  } catch {
    return { ...defaults }
  }
}

export const usePreferenceStore = defineStore('preference', () => {
  const saved = load()
  const appearance = ref<Appearance>(saved.appearance)
  const primary = ref<PrimaryId>(saved.primary)
  const nav = ref<NavMode>(saved.nav)
  const collapsed = ref(saved.collapsed)
  const showTabs = ref(saved.showTabs)
  const compact = ref(saved.compact)
  const watermark = ref(saved.watermark)
  const locked = ref(false)
  const drawerOpen = ref(false)
  const systemDark = ref(typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const isDark = computed(() => appearance.value === 'dark' || (appearance.value === 'system' && systemDark.value))
  const hex = computed(() => primaryHex(primary.value))

  if (typeof window !== 'undefined') {
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    media.addEventListener('change', (event) => {
      systemDark.value = event.matches
    })
  }

  watch([appearance, primary, nav, collapsed, showTabs, compact, watermark, isDark, hex], () => {
    const state: PreferenceState = {
      appearance: appearance.value,
      primary: primary.value,
      nav: nav.value,
      collapsed: collapsed.value,
      showTabs: showTabs.value,
      compact: compact.value,
      watermark: watermark.value,
    }
    localStorage.setItem(key, JSON.stringify(state))
    applyTheme(isDark.value, hex.value)
  }, { immediate: true })

  function toggleTheme() {
    appearance.value = isDark.value ? 'light' : 'dark'
  }

  return { appearance, primary, nav, collapsed, showTabs, compact, watermark, locked, drawerOpen, isDark, hex, toggleTheme }
})
