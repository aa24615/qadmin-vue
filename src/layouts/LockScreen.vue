<script setup lang="ts">
import { NButton, NInput } from 'naive-ui'
import { ref } from 'vue'
import { errorMessage } from '@/api/types'
import BrandMark from '@/components/BrandMark.vue'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const preference = usePreferenceStore()
const session = useSessionStore()
const password = ref('')
const error = ref('')
const submitting = ref(false)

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
      <h2 style="margin: 16px 0 4px;">屏幕已锁定</h2>
      <p class="qa-muted">{{ session.current?.user.name }}，输入密码后继续。</p>
      <n-input v-model:value="password" type="password" show-password-on="click" placeholder="密码" style="margin: 16px 0;" />
      <p v-if="error" style="color: var(--qa-danger); margin-top: 0;">{{ error }}</p>
      <n-button attr-type="submit" type="primary" block :loading="submitting">解锁</n-button>
    </form>
  </div>
</template>
