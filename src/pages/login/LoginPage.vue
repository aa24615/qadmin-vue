<script setup lang="ts">
import { NButton, NForm, NFormItem, NInput } from 'naive-ui'
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { demoMode } from '@/api'
import { demoPassword } from '@/api/demo-data'
import { errorMessage } from '@/api/types'
import BrandMark from '@/components/BrandMark.vue'
import LocaleSwitch from '@/components/LocaleSwitch.vue'
import { copies, fill, shellError } from '@/core/i18n'
import { landingPath } from '@/core/modules'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

const version = __APP_VERSION__
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const preference = usePreferenceStore()
const copy = computed(() => copies[preference.locale])
const form = reactive({ username: '', password: '' })
const submitting = ref(false)
const error = ref('')
const shownError = computed(() => shellError(preference.locale, error.value || session.lastError))
const points = computed(() => [
  { title: copy.value.login.points.roles, body: copy.value.login.points.rolesBody },
  { title: copy.value.login.points.nav, body: copy.value.login.points.navBody },
  { title: copy.value.login.points.local, body: copy.value.login.points.localBody },
])
const demos = computed(() => [
  { username: 'admin', name: '沈知衡', role: copy.value.login.roles.admin, access: copy.value.login.access.admin },
  { username: 'operator', name: '周予安', role: copy.value.login.roles.operator, access: copy.value.login.access.operator },
  { username: 'viewer', name: '陈见山', role: copy.value.login.roles.viewer, access: copy.value.login.access.viewer },
])

function fillAccount(username: string) {
  form.username = username
  form.password = demoPassword
  error.value = ''
}

async function submit() {
  error.value = ''
  submitting.value = true
  try {
    await session.login(form.username, form.password)
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
    const safe = redirect.startsWith('/') && !redirect.startsWith('//') ? redirect : landingPath(session.permissions)
    await router.replace(safe)
  } catch (reason) {
    error.value = errorMessage(reason)
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="qa-login">
    <section class="qa-login-story">
      <div>
        <div class="qa-login-tools">
          <BrandMark :size="42" />
          <LocaleSwitch />
        </div>
        <p style="margin: 18px 0 0; letter-spacing: 0.14em; font-size: 12px;">{{ copy.login.kicker }}</p>
        <h1>{{ copy.login.headline }}</h1>
        <ul class="qa-login-points">
          <li v-for="item in points" :key="item.title"><strong>{{ item.title }}</strong><span>{{ item.body }}</span></li>
        </ul>
      </div>
      <small class="qa-muted">{{ fill(copy.login.version, { version }) }}</small>
    </section>
    <section class="qa-login-form">
      <div class="qa-login-card">
        <h2>{{ copy.login.title }}</h2>
        <p class="qa-muted">{{ copy.login.hint }}</p>
        <n-form style="margin-top: 22px;" @submit.prevent="submit">
          <n-form-item :label="copy.login.account">
            <n-input v-model:value="form.username" size="large" autocomplete="username" :placeholder="copy.login.account" />
          </n-form-item>
          <n-form-item :label="copy.login.password">
            <n-input v-model:value="form.password" size="large" type="password" show-password-on="click" autocomplete="current-password" :placeholder="copy.login.password" />
          </n-form-item>
          <p v-if="shownError" style="color: var(--qa-danger); margin-top: 0;">{{ shownError }}</p>
          <n-button attr-type="submit" type="primary" size="large" block :loading="submitting">{{ copy.login.submit }}</n-button>
        </n-form>
        <div v-if="demoMode" class="qa-demos">
          <button v-for="item in demos" :key="item.username" type="button" @click="fillAccount(item.username)">
            <strong>{{ item.name }} · {{ item.role }}</strong>
            <small>{{ item.username }} / {{ demoPassword }} · {{ item.access }}</small>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
