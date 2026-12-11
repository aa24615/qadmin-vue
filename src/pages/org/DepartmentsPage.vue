<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NInputNumber, NSelect, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Department } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'departments' })

const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const rows = ref<Department[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ name: '', parentId: '' as string, leader: '', memberCount: 1 })
const session = useSessionStore()
const writable = computed(() => hasPermission(session.permissions, 'departments:write'))
const parentOptions = computed(() => [
  { label: '无上级', value: '' },
  ...rows.value.filter((item) => item.id !== editingId.value).map((item) => ({ label: item.name, value: item.id })),
])
const columns = computed<DataTableColumns<Department>>(() => {
  const base: DataTableColumns<Department> = [
    { title: '部门', key: 'name' },
    { title: '上级', key: 'parentId', render: (row) => rows.value.find((item) => item.id === row.parentId)?.name ?? '无' },
    { title: '负责人', key: 'leader' },
    { title: '人数', key: 'memberCount', width: 90 },
  ]
  if (writable.value) {
    base.push({
      title: '操作', key: 'actions', width: 140,
      render: (row) => h('div', { class: 'qa-row-actions' }, [
        h(NButton, { text: true, type: 'primary', onClick: () => openEdit(row) }, { default: () => '编辑' }),
        h(NButton, { text: true, type: 'error', onClick: () => remove(row) }, { default: () => '删除' }),
      ]),
    })
  }
  return base
})

async function load() {
  loading.value = true
  try { rows.value = await api.listDepartments() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', parentId: rows.value[0]?.id ?? '', leader: '', memberCount: 1 })
  show.value = true
}
function openEdit(row: Department) {
  editingId.value = row.id
  Object.assign(form, { name: row.name, parentId: row.parentId ?? '', leader: row.leader, memberCount: row.memberCount })
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveDepartment({ name: form.name, leader: form.leader, parentId: form.parentId || null, memberCount: Number(form.memberCount) }, editingId.value ?? undefined)
    message.success('部门已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: Department) {
  dialog.warning({
    title: '删除部门', content: `确定删除 ${row.name}？有下级部门时不能删除。`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteDepartment(row.id); message.success('部门已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="部门组织" description="用上级部门表示从属。人数是登记值，不会自动统计账号。">
      <template #actions><n-button v-can="'departments:write'" type="primary" @click="openCreate">新建部门</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <n-data-table :columns="columns" :data="rows" :loading="loading" :row-key="(row: Department) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" />
    </article>
    <n-drawer v-model:show="show" :width="420">
      <n-drawer-content :title="editingId ? '编辑部门' : '新建部门'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="名称" path="name" :rule="{ required: true, message: '请填写部门名称', trigger: 'blur' }"><n-input v-model:value="form.name" maxlength="24" /></n-form-item>
          <n-form-item label="上级"><n-select v-model:value="form.parentId" :options="parentOptions" /></n-form-item>
          <n-form-item label="负责人" path="leader" :rule="{ required: true, message: '请填写负责人', trigger: 'blur' }"><n-input v-model:value="form.leader" maxlength="32" /></n-form-item>
          <n-form-item label="人数"><n-input-number v-model:value="form.memberCount" :min="0" :max="9999" style="width: 100%;" /></n-form-item>
        </n-form>
        <template #footer>
          <div style="display: flex; justify-content: flex-end; gap: 8px; width: 100%;">
            <n-button @click="show = false">取消</n-button>
            <n-button type="primary" :loading="saving" @click="save">保存</n-button>
          </div>
        </template>
      </n-drawer-content>
    </n-drawer>
  </section>
</template>
