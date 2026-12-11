<script setup lang="ts">
import { useLoadingBar } from 'naive-ui'
import { useRouter } from 'vue-router'
import BrandMark from '@/components/BrandMark.vue'
import { useSessionStore } from '@/stores/session'

const bar = useLoadingBar()
const router = useRouter()
const session = useSessionStore()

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
    <span>正在打开工作台</span>
  </div>
  <router-view v-show="session.ready" />
</template>
