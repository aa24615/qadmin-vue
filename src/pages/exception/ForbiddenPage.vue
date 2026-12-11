<script setup lang="ts">
import { NButton } from 'naive-ui'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { copies } from '@/core/i18n'
import { landingPath } from '@/core/modules'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const router = useRouter()
const session = useSessionStore()
const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])
const home = computed(() => landingPath(session.permissions))
</script>

<template>
  <section class="qa-page" style="min-height: 50vh; justify-content: center;">
    <p style="font-family: var(--qa-serif); font-size: 72px; margin: 0; letter-spacing: -0.04em;">403</p>
    <h1 style="margin: 0;">{{ copy.exceptions.forbiddenTitle }}</h1>
    <p class="qa-muted">{{ copy.exceptions.forbiddenBody }}</p>
    <n-button type="primary" @click="router.push(home)">{{ copy.exceptions.back }}</n-button>
  </section>
</template>
