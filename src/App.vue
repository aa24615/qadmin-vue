<script setup lang="ts">
import { darkTheme, dateEnUS, dateZhCN, enUS, NConfigProvider, NDialogProvider, NLoadingBarProvider, NMessageProvider, NNotificationProvider, zhCN } from 'naive-ui'
import { computed } from 'vue'
import RootView from './RootView.vue'
import { themeOverrides } from './core/theme'
import { usePreferenceStore } from './stores/preference'

const preference = usePreferenceStore()
const theme = computed(() => (preference.isDark ? darkTheme : null))
const overrides = computed(() => themeOverrides(preference.hex, preference.isDark))
const naiveLocale = computed(() => (preference.locale === 'en-US' ? enUS : zhCN))
const naiveDateLocale = computed(() => (preference.locale === 'en-US' ? dateEnUS : dateZhCN))
</script>

<template>
  <n-config-provider :theme="theme" :theme-overrides="overrides" :locale="naiveLocale" :date-locale="naiveDateLocale" abstract>
    <n-loading-bar-provider>
      <n-dialog-provider>
        <n-notification-provider>
          <n-message-provider>
            <RootView />
          </n-message-provider>
        </n-notification-provider>
      </n-dialog-provider>
    </n-loading-bar-provider>
  </n-config-provider>
</template>
