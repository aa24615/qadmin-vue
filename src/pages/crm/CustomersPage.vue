<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Customer, type CustomerLevel, type CustomerStatus } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'customers' })

const levels = [
  { label: '普通', value: 'normal' },
  { label: '重要', value: 'important' },
  { label: '战略', value: 'strategic' },
]
const statuses = [
  { label: '跟进中', value: 'active' },
  { label: '暂停', value: 'paused' },
]
const session = useSessionStore()
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const rows = ref<Customer[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ name: '', company: '', phone: '', level: 'normal' as CustomerLevel, owner: '', status: 'active' as CustomerStatus })
const canWrite = computed(() => hasPermission(session.permissions, 'customers:write'))
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return rows.value.filter((row) => !query || `${row.name} ${row.company} ${row.owner}`.toLowerCase().includes(query))
})
const labelOf = (options: { label: string; value: string }[], value: string) => options.find((item) => item.value === value)?.label ?? value
const columns = computed<DataTableColumns<Customer>>(() => {
  const base: DataTableColumns<Customer> = [
    { title: '客户', key: 'name' },
    { title: '公司', key: 'company' },
    { title: '电话', key: 'phone' },
    { title: '级别', key: 'level', render: (row) => labelOf(levels, row.level) },
    { title: '负责人', key: 'owner' },
    { title: '状态', key: 'status', render: (row) => h(NTag, { size: 'small', bordered: false, type: row.status === 'active' ? 'success' : 'default' }, { default: () => labelOf(statuses, row.status) }) },
    { title: '建档', key: 'createdAt', render: (row) => formatDateTime(row.createdAt) },
  ]
  if (canWrite.value) {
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
  try { rows.value = await api.listCustomers() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', company: '', phone: '', level: 'normal', owner: session.current?.user.name ?? '', status: 'active' })
  show.value = true
}
function openEdit(row: Customer) {
  editingId.value = row.id
  Object.assign(form, row)
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveCustomer({ ...form }, editingId.value ?? undefined)
    message.success('客户已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: Customer) {
  dialog.warning({
    title: '删除客户', content: `确定删除 ${row.name}？`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteCustomer(row.id); message.success('客户已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="客户档案" description="记录正在跟进的客户。级别只表示优先级。">
      <template #actions><n-button v-can="'customers:write'" type="primary" @click="openCreate">新建客户</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters"><n-input v-model:value="keyword" clearable placeholder="搜索客户、公司或负责人" style="width: 260px;" /></div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: Customer) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="920" />
    </article>
    <n-drawer v-model:show="show" :width="440">
      <n-drawer-content :title="editingId ? '编辑客户' : '新建客户'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="姓名" path="name" :rule="{ required: true, message: '请填写姓名', trigger: 'blur' }"><n-input v-model:value="form.name" maxlength="32" /></n-form-item>
          <n-form-item label="公司" path="company" :rule="{ required: true, message: '请填写公司', trigger: 'blur' }"><n-input v-model:value="form.company" maxlength="40" /></n-form-item>
          <n-form-item label="电话" path="phone" :rule="{ required: true, message: '请填写电话', trigger: 'blur' }"><n-input v-model:value="form.phone" maxlength="20" /></n-form-item>
          <n-form-item label="级别"><n-select v-model:value="form.level" :options="levels" /></n-form-item>
          <n-form-item label="负责人" path="owner" :rule="{ required: true, message: '请填写负责人', trigger: 'blur' }"><n-input v-model:value="form.owner" maxlength="32" /></n-form-item>
          <n-form-item label="状态"><n-select v-model:value="form.status" :options="statuses" /></n-form-item>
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
