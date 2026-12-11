<script setup lang="ts">
import { NButton, NForm, NFormItem, NInput } from 'naive-ui'
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { demoMode } from '@/api'
import { demoPassword } from '@/api/demo-data'
import { errorMessage } from '@/api/types'
import BrandMark from '@/components/BrandMark.vue'
import { landingPath } from '@/core/modules'
import { useSessionStore } from '@/stores/session'

const version = __APP_VERSION__
const route = useRoute()
const router = useRouter()
const session = useSessionStore()
const form = reactive({ username: '', password: '' })
const submitting = ref(false)
const error = ref('')
const demos = [
  { username: 'admin', name: '沈知衡', role: '管理员', access: '全部功能' },
  { username: 'operator', name: '周予安', role: '运营', access: '工单处理，客户与公告只读' },
  { username: 'viewer', name: '陈见山', role: '访客', access: '概览、工作台和消息' },
]

function fill(username: string) {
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
        <BrandMark :size="42" />
        <p style="margin: 18px 0 0; letter-spacing: 0.14em; font-size: 12px;">QADMIN · 后台管理</p>
        <h1>把一天的运营，放回同一张桌子上。</h1>
        <ul class="qa-login-points">
          <li><strong>角色决定能看见什么</strong><span>菜单和按钮使用同一组权限码。</span></li>
          <li><strong>导航可以按习惯换</strong><span>双轨、侧栏和顶栏随时切换。</span></li>
          <li><strong>先在本地把流程走通</strong><span>演示数据留在这台浏览器，接口准备好后再切换。</span></li>
        </ul>
      </div>
      <small style="color: var(--qa-ink-muted);">版本 {{ version }}</small>
    </section>
    <section class="qa-login-form">
      <div class="qa-login-card">
        <h2>进入工作台</h2>
        <p class="qa-muted">使用已有账号登录。演示环境可以直接填入下面的账号。</p>
        <n-form style="margin-top: 22px;" @submit.prevent="submit">
          <n-form-item label="账号">
            <n-input v-model:value="form.username" size="large" autocomplete="username" placeholder="账号" />
          </n-form-item>
          <n-form-item label="密码">
            <n-input v-model:value="form.password" size="large" type="password" show-password-on="click" autocomplete="current-password" placeholder="密码" />
          </n-form-item>
          <p v-if="error || session.lastError" style="color: var(--qa-danger); margin-top: 0;">{{ error || session.lastError }}</p>
          <n-button attr-type="submit" type="primary" size="large" block :loading="submitting">登录</n-button>
        </n-form>
        <div v-if="demoMode" class="qa-demos">
          <button v-for="item in demos" :key="item.username" type="button" @click="fill(item.username)">
            <strong>{{ item.name }} · {{ item.role }}</strong>
            <small>{{ item.username }} / {{ demoPassword }} · {{ item.access }}</small>
          </button>
        </div>
      </div>
    </section>
  </div>
</template>
