<script setup lang="ts">
import { NButton, NForm, NFormItem, NInput, useMessage } from 'naive-ui'
import { reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'profile' })

const session = useSessionStore()
const message = useMessage()
const saving = ref(false)
const form = reactive({
  name: session.current?.user.name ?? '',
  email: session.current?.user.email ?? '',
})

async function save() {
  saving.value = true
  try {
    session.apply(await api.updateProfile({ name: form.name, email: form.email }))
    message.success('资料已更新')
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="qa-page">
    <PageHeader title="个人中心" description="这里只改你自己的姓名和邮箱，不改角色，也不改能不能登录。" />
    <article class="qa-card qa-card-pad" style="max-width: 520px;">
      <div style="display: flex; align-items: center; gap: 12px; margin-bottom: 16px;">
        <UserAvatar :name="form.name || '我'" :size="48" />
        <div>
          <strong>{{ session.current?.user.username }}</strong>
          <p class="qa-muted" style="margin: 2px 0 0;">{{ session.current?.role.name }}</p>
        </div>
      </div>
      <n-form label-placement="top" @submit.prevent="save">
        <n-form-item label="姓名"><n-input v-model:value="form.name" maxlength="32" /></n-form-item>
        <n-form-item label="邮箱"><n-input v-model:value="form.email" maxlength="100" /></n-form-item>
        <n-button attr-type="submit" type="primary" :loading="saving">保存</n-button>
      </n-form>
    </article>
  </section>
</template>
