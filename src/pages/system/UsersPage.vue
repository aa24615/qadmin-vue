<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type RoleOption, type User, type UserStatus } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import UserAvatar from '@/components/UserAvatar.vue'
import { formatDateTime } from '@/core/format'
import { hasPermission, permissions } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'users' })

const session = useSessionStore()
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const show = ref(false)
const saving = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const status = ref<'all' | UserStatus>('all')
const rows = ref<User[]>([])
const roleOptions = ref<RoleOption[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ username: '', name: '', email: '', roleId: '', status: 'enabled' as UserStatus })
const canWrite = computed(() => hasPermission(session.permissions, permissions.usersWrite))
const filtered = computed(() => rows.value.filter((row) => {
  const query = keyword.value.trim().toLowerCase()
  const matched = !query || `${row.username} ${row.name} ${row.email}`.toLowerCase().includes(query)
  return matched && (status.value === 'all' || row.status === status.value)
}))
const rules: FormRules = {
  username: [{ required: true, message: '请填写账号', trigger: 'blur' }],
  name: [{ required: true, message: '请填写姓名', trigger: 'blur' }],
  email: [{ required: true, message: '请填写邮箱', trigger: 'blur' }],
  roleId: [{ required: true, message: '请选择角色', trigger: 'change' }],
}
const columns = computed<DataTableColumns<User>>(() => {
  const base: DataTableColumns<User> = [
    {
      title: '成员',
      key: 'name',
      render: (row) => h('div', { class: 'qa-user-cell' }, [
        h(UserAvatar, { name: row.name }),
        h('div', [h('strong', row.name), h('small', row.username)]),
      ]),
    },
    { title: '邮箱', key: 'email' },
    { title: '角色', key: 'roleId', render: (row) => roleOptions.value.find((item) => item.id === row.roleId)?.name ?? row.roleId },
    {
      title: '状态',
      key: 'status',
      render: (row) => h(NTag, { size: 'small', bordered: false, type: row.status === 'enabled' ? 'success' : 'default' }, { default: () => (row.status === 'enabled' ? '启用' : '停用') }),
    },
    { title: '创建时间', key: 'createdAt', render: (row) => formatDateTime(row.createdAt) },
  ]
  if (!canWrite.value) return base
  base.push({
    title: '操作',
    key: 'actions',
    width: 140,
    render: (row) => h('div', { class: 'qa-row-actions' }, [
      h(NButton, { text: true, type: 'primary', disabled: row.locked, onClick: () => openEdit(row) }, { default: () => '编辑' }),
      h(NButton, { text: true, type: 'error', disabled: row.locked, onClick: () => remove(row) }, { default: () => '删除' }),
    ]),
  })
  return base
})

async function load() {
  loading.value = true
  try {
    const directory = await api.listUsers()
    rows.value = directory.items
    roleOptions.value = directory.roleOptions
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    loading.value = false
  }
}

function resetForm() {
  form.username = ''
  form.name = ''
  form.email = ''
  form.roleId = roleOptions.value.find((item) => item.assignable)?.id ?? ''
  form.status = 'enabled'
}

function openCreate() {
  editingId.value = null
  resetForm()
  show.value = true
}

function openEdit(row: User) {
  editingId.value = row.id
  form.username = row.username
  form.name = row.name
  form.email = row.email
  form.roleId = row.roleId
  form.status = row.status
  show.value = true
}

async function save() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    await api.saveUser({ ...form }, editingId.value ?? undefined)
    message.success(editingId.value ? '成员已更新' : '成员已创建，演示密码与登录页相同')
    show.value = false
    await load()
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    saving.value = false
  }
}

function remove(row: User) {
  dialog.warning({
    title: '删除成员',
    content: `确定删除 ${row.name}？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await api.deleteUser(row.id)
        message.success('成员已删除')
        await load()
      } catch (reason) {
        message.error(errorMessage(reason))
      }
    },
  })
}

onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="用户管理" description="管理谁可以登录，以及他们属于哪个角色。">
      <template #actions>
        <n-button v-can="'users:write'" type="primary" @click="openCreate">新建用户</n-button>
      </template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters">
        <n-input v-model:value="keyword" clearable placeholder="搜索账号、姓名或邮箱" style="width: 240px;" />
        <n-select v-model:value="status" style="width: 140px;" :options="[{ label: '全部状态', value: 'all' }, { label: '启用', value: 'enabled' }, { label: '停用', value: 'disabled' }]" />
      </div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: User) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="880" />
    </article>
    <n-drawer v-model:show="show" :width="420">
      <n-drawer-content :title="editingId ? '编辑用户' : '新建用户'" closable>
        <n-form ref="formRef" :model="form" :rules="rules" label-placement="top">
          <n-form-item label="账号" path="username"><n-input v-model:value="form.username" placeholder="3–32 位小写字母、数字或 . _ -" /></n-form-item>
          <n-form-item label="姓名" path="name"><n-input v-model:value="form.name" maxlength="32" /></n-form-item>
          <n-form-item label="邮箱" path="email"><n-input v-model:value="form.email" maxlength="100" /></n-form-item>
          <n-form-item label="角色" path="roleId">
            <n-select v-model:value="form.roleId" :options="roleOptions.map((item) => ({ label: item.name, value: item.id, disabled: !item.assignable && item.id !== form.roleId }))" />
          </n-form-item>
          <n-form-item label="状态" path="status">
            <n-select v-model:value="form.status" :options="[{ label: '启用', value: 'enabled' }, { label: '停用', value: 'disabled' }]" />
          </n-form-item>
        </n-form>
        <template #footer>
          <n-button @click="show = false">取消</n-button>
          <n-button type="primary" :loading="saving" @click="save">保存</n-button>
        </template>
      </n-drawer-content>
    </n-drawer>
  </section>
</template>
