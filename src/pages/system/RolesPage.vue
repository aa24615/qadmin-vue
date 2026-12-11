<script setup lang="ts">
import { NButton, NCheckbox, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type RoleRow } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { hasPermission, permissionGroups, type Permission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'roles' })

const session = useSessionStore()
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const locked = ref(false)
const rows = ref<RoleRow[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ name: '', description: '', permissions: [] as Permission[] })
const canWrite = computed(() => hasPermission(session.permissions, 'roles:write'))
const columns = computed<DataTableColumns<RoleRow>>(() => {
  const base: DataTableColumns<RoleRow> = [
    { title: '角色', key: 'name', render: (row) => row.locked ? `${row.name} · 内置` : row.name },
    { title: '说明', key: 'description' },
    { title: '成员', key: 'memberCount', width: 80 },
    { title: '权限', key: 'permissions', width: 90, render: (row) => `${row.permissions.length} 项` },
  ]
  if (!canWrite.value) return base
  base.push({
    title: '操作',
    key: 'actions',
    width: 140,
    render: (row) => h('div', { class: 'qa-row-actions' }, [
      h(NButton, { text: true, type: 'primary', disabled: !row.manageable, onClick: () => openEdit(row) }, { default: () => '编辑' }),
      h(NButton, { text: true, type: 'error', disabled: !row.manageable, onClick: () => remove(row) }, { default: () => '删除' }),
    ]),
  })
  return base
})

async function load() {
  loading.value = true
  try {
    rows.value = await api.listRoles()
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    loading.value = false
  }
}

function openCreate() {
  editingId.value = null
  locked.value = false
  form.name = ''
  form.description = ''
  form.permissions = []
  show.value = true
}

function openEdit(row: RoleRow) {
  editingId.value = row.id
  locked.value = row.locked
  form.name = row.name
  form.description = row.description
  form.permissions = [...row.permissions]
  show.value = true
}

function checked(code: Permission) {
  return form.permissions.includes(code)
}

function toggle(code: Permission, value: boolean) {
  const next = new Set(form.permissions)
  if (value) next.add(code)
  else next.delete(code)
  const group = permissionGroups.find((item) => item.write === code)
  if (group?.write && value) next.add(group.read)
  form.permissions = [...next]
}

async function save() {
  try {
    await formRef.value?.validate()
  } catch {
    return
  }
  saving.value = true
  try {
    await api.saveRole({ name: form.name, description: form.description, permissions: form.permissions }, editingId.value ?? undefined)
    message.success('角色已保存')
    show.value = false
    await load()
  } catch (reason) {
    message.error(errorMessage(reason))
  } finally {
    saving.value = false
  }
}

function remove(row: RoleRow) {
  dialog.warning({
    title: '删除角色',
    content: `确定删除 ${row.name}？仍有成员时无法删除。`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await api.deleteRole(row.id)
        message.success('角色已删除')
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
    <PageHeader title="角色权限" description="勾选管理权限时，保存后会自动带上对应的查看权限。">
      <template #actions>
        <n-button v-can="'roles:write'" type="primary" @click="openCreate">新建角色</n-button>
      </template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <n-data-table :columns="columns" :data="rows" :loading="loading" :row-key="(row: RoleRow) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" />
    </article>
    <n-drawer v-model:show="show" :width="440">
      <n-drawer-content :title="editingId ? '编辑角色' : '新建角色'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="名称" path="name" :rule="{ required: true, message: '请填写角色名称', trigger: 'blur' }">
            <n-input v-model:value="form.name" maxlength="24" :disabled="locked" />
          </n-form-item>
          <n-form-item label="说明" path="description">
            <n-input v-model:value="form.description" type="textarea" maxlength="160" :disabled="locked" />
          </n-form-item>
          <div v-for="group in permissionGroups" :key="group.read" style="display: flex; justify-content: space-between; gap: 12px; padding: 10px 0; border-top: 1px solid var(--qa-line);">
            <strong>{{ group.label }}</strong>
            <span style="display: flex; gap: 14px;">
              <n-checkbox :checked="checked(group.read)" :disabled="locked || Boolean(group.write && checked(group.write))" @update:checked="toggle(group.read, $event)">查看</n-checkbox>
              <n-checkbox v-if="group.write" :checked="checked(group.write)" :disabled="locked" @update:checked="toggle(group.write, $event)">管理</n-checkbox>
            </span>
          </div>
        </n-form>
        <template #footer>
          <n-button @click="show = false">取消</n-button>
          <n-button type="primary" :disabled="locked" :loading="saving" @click="save">保存</n-button>
        </template>
      </n-drawer-content>
    </n-drawer>
  </section>
</template>
