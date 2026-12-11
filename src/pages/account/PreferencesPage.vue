<script setup lang="ts">
import { NButton, NSwitch, useDialog, useMessage } from 'naive-ui'
import { computed } from 'vue'
import { demoMode, resetDemoData } from '@/api'
import LocaleSwitch from '@/components/LocaleSwitch.vue'
import PageHeader from '@/components/PageHeader.vue'
import { copies, fill } from '@/core/i18n'
import { primaryPresets, type Appearance, type NavMode, type PrimaryId } from '@/core/theme'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'preferences' })

const version = __APP_VERSION__
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const copy = computed(() => copies[preference.locale])
const appearanceIds: Appearance[] = ['light', 'dark', 'system']
const navIds: NavMode[] = ['rail', 'classic', 'top']

function choosePrimary(id: PrimaryId) {
  preference.primary = id
}

function resetDemo() {
  const text = copy.value.preferences
  dialog.warning({
    title: text.resetTitle,
    content: text.resetBody,
    positiveText: text.resetConfirm,
    negativeText: text.resetCancel,
    onPositiveClick: () => {
      if (!resetDemoData()) {
        message.warning(copy.value.preferences.resetUnavailable)
        return
      }
      window.location.reload()
    },
  })
}
</script>

<template>
  <section class="qa-page">
    <PageHeader :title="copy.preferences.title" :description="copy.preferences.description" />
    <article class="qa-card qa-card-pad">
      <h2 class="qa-section-title">{{ copy.preferences.language }}</h2>
      <LocaleSwitch />
      <p class="qa-muted" style="margin: 8px 0 0;">{{ copy.preferences.languageHint }}</p>
    </article>
    <article class="qa-card qa-card-pad">
      <h2 class="qa-section-title">{{ copy.appearance.heading }}</h2>
      <div class="qa-filters">
        <n-button v-for="id in appearanceIds" :key="id" :type="preference.appearance === id ? 'primary' : 'default'" @click="preference.appearance = id">{{ copy.appearance[id] }}</n-button>
      </div>
      <div class="qa-filters">
        <button v-for="item in primaryPresets" :key="item.id" type="button" :aria-label="copy.colors[item.id]" :style="{ width: '28px', height: '28px', borderRadius: '50%', border: preference.primary === item.id ? '2px solid var(--qa-text)' : '2px solid transparent', background: item.hex }" @click="choosePrimary(item.id)" />
      </div>
    </article>
    <article class="qa-card qa-card-pad">
      <h2 class="qa-section-title">{{ copy.layout.heading }}</h2>
      <div class="qa-filters">
        <n-button v-for="id in navIds" :key="id" :type="preference.nav === id ? 'primary' : 'default'" @click="preference.nav = id">{{ copy.layout[id] }}</n-button>
      </div>
      <p class="qa-muted">{{ copy.layout.tips[preference.nav] }}</p>
    </article>
    <article class="qa-card qa-card-pad">
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>{{ copy.preferences.tabsLabel }}<small class="qa-muted" style="display: block;">{{ copy.preferences.tabsHint }}</small></span>
        <n-switch v-model:value="preference.showTabs" />
      </div>
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>{{ copy.preferences.compact }}<small class="qa-muted" style="display: block;">{{ copy.preferences.compactHint }}</small></span>
        <n-switch v-model:value="preference.compact" />
      </div>
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>{{ copy.preferences.watermarkLabel }}<small class="qa-muted" style="display: block;">{{ copy.preferences.watermarkHint }}</small></span>
        <n-switch v-model:value="preference.watermark" />
      </div>
    </article>
    <article v-if="demoMode" class="qa-card qa-card-pad">
      <h2 class="qa-section-title">{{ copy.preferences.demoTitle }}</h2>
      <p class="qa-muted">{{ copy.preferences.demoBody }}</p>
      <n-button style="margin-top: 8px;" @click="resetDemo">{{ copy.preferences.demoAction }}</n-button>
    </article>
    <p class="qa-muted">{{ fill(copy.preferences.version, { version }) }}</p>
  </section>
</template>
