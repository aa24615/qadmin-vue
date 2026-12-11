<script setup lang="ts">
import { NButton } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { landingPath } from '@/core/modules'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const session = useSessionStore()
const home = computed(() => landingPath(session.permissions))
</script>

<template>
  <section class="qa-page" style="min-height: 50vh; justify-content: center;">
    <p style="font-family: var(--qa-serif); font-size: 72px; margin: 0; letter-spacing: -0.04em;">404</p>
    <h1 style="margin: 0;">没有这个页面</h1>
    <p class="qa-muted">地址可能写错了，或者这个功能还没有登记到模块表。</p>
    <n-button type="primary" @click="router.push(home)">返回工作台</n-button>
  </section>
</template>
