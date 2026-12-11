<script setup lang="ts">
import { NButton, NInput } from 'naive-ui'
import { computed, ref } from 'vue'
import { errorMessage } from '@/api/types'
import BrandMark from '@/components/BrandMark.vue'
import { copies, fill, shellError } from '@/core/i18n'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const preference = usePreferenceStore()
const session = useSessionStore()
const copy = computed(() => copies[preference.locale])
const password = ref('')
const error = ref('')
const submitting = ref(false)
const shownError = computed(() => (error.value ? shellError(preference.locale, error.value) : ''))

async function unlock() {
  const username = session.current?.user.username
  if (!username) return
  submitting.value = true
  error.value = ''
  try {
    await session.login(username, password.value)
    password.value = ''
    preference.locked = false
  } catch (reason) {
    error.value = errorMessage(reason)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="qa-lock">
    <form class="qa-lock-card" @submit.prevent="unlock">
      <BrandMark :size="48" />
      <h2 style="margin: 16px 0 4px;">{{ copy.lock.title }}</h2>
      <p class="qa-muted">{{ fill(copy.lock.hint, { name: session.current?.user.name || '' }) }}</p>
      <n-input v-model:value="password" type="password" show-password-on="click" :placeholder="copy.lock.password" style="margin: 16px 0;" />
      <p v-if="shownError" style="color: var(--qa-danger); margin-top: 0;">{{ shownError }}</p>
      <n-button attr-type="submit" type="primary" block :loading="submitting">{{ copy.lock.unlock }}</n-button>
    </form>
  </div>
</template>
