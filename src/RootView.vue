<script setup lang="ts">
import { useLoadingBar } from 'naive-ui'
import { computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { copies, formatDocumentTitle } from '@/core/i18n'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const bar = useLoadingBar()
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])

watch(() => preference.locale, () => {
  document.title = formatDocumentTitle(preference.locale, route)
})

router.beforeEach(() => {
  bar.start()
})
router.afterEach(() => {
  bar.finish()
})
router.onError(() => {
  bar.error()
})
</script>

<template>
  <div v-if="!session.ready" class="qa-boot">
    <BrandMark :size="42" />
    <span>{{ copy.boot.opening }}</span>
  </div>
  <router-view v-show="session.ready" />
</template>
