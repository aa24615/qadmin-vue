<script setup lang="ts">
import { NButton, NDrawer, NDrawerContent, NSwitch } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import LocaleSwitch from '@/components/LocaleSwitch.vue'
import { copies } from '@/core/i18n'
import { primaryPresets, type Appearance, type NavMode, type PrimaryId } from '@/core/theme'
import { usePreferenceStore } from '@/stores/preference'

const preference = usePreferenceStore()
const router = useRouter()
const copy = computed(() => copies[preference.locale])
const appearanceIds: Appearance[] = ['light', 'dark', 'system']
const navIds: NavMode[] = ['rail', 'classic', 'top']

function choosePrimary(id: PrimaryId) {
  preference.primary = id
}
</script>

<template>
  <n-drawer v-model:show="preference.drawerOpen" :width="360" placement="right">
    <n-drawer-content :title="copy.drawer.title" closable>
      <h3 class="qa-section-title">{{ copy.preferences.language }}</h3>
      <LocaleSwitch />
      <p class="qa-muted" style="margin: 8px 0 18px;">{{ copy.preferences.languageHint }}</p>
      <h3 class="qa-section-title">{{ copy.appearance.heading }}</h3>
      <div class="qa-filters">
        <n-button v-for="id in appearanceIds" :key="id" size="small" :type="preference.appearance === id ? 'primary' : 'default'" @click="preference.appearance = id">{{ copy.appearance[id] }}</n-button>
      </div>
      <div class="qa-filters">
        <button v-for="item in primaryPresets" :key="item.id" type="button" :aria-label="copy.colors[item.id]" :style="{ width: '28px', height: '28px', borderRadius: '50%', border: preference.primary === item.id ? '2px solid var(--qa-text)' : '2px solid transparent', background: item.hex }" @click="choosePrimary(item.id)" />
      </div>
      <h3 class="qa-section-title">{{ copy.layout.heading }}</h3>
      <div class="qa-filters">
        <n-button v-for="id in navIds" :key="id" size="small" :type="preference.nav === id ? 'primary' : 'default'" @click="preference.nav = id">{{ copy.layout[id] }}</n-button>
      </div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>{{ copy.preferences.tabs }}</span><n-switch v-model:value="preference.showTabs" /></div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>{{ copy.preferences.compact }}</span><n-switch v-model:value="preference.compact" /></div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>{{ copy.preferences.watermark }}</span><n-switch v-model:value="preference.watermark" /></div>
      <n-button style="margin-top: 12px;" block @click="preference.drawerOpen = false; router.push('/account/preferences')">{{ copy.drawer.openFull }}</n-button>
    </n-drawer-content>
  </n-drawer>
</template>
