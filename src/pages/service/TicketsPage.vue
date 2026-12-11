<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Ticket, type TicketPriority, type TicketStatus } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'tickets' })

const priorities = [
  { label: '低', value: 'low' },
  { label: '普通', value: 'normal' },
  { label: '高', value: 'high' },
  { label: '紧急', value: 'urgent' },
]
const statuses = [
  { label: '待处理', value: 'open' },
  { label: '处理中', value: 'processing' },
  { label: '已完成', value: 'done' },
]
const statusType = { open: 'warning', processing: 'info', done: 'success' } as const
const session = useSessionStore()
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const status = ref<'all' | TicketStatus>('all')
const rows = ref<Ticket[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ title: '', customer: '', priority: 'normal' as TicketPriority, status: 'open' as TicketStatus, assignee: '', summary: '' })
const canWrite = computed(() => hasPermission(session.permissions, 'tickets:write'))
const filtered = computed(() => rows.value.filter((row) => {
  const query = keyword.value.trim().toLowerCase()
  const matched = !query || `${row.title} ${row.customer} ${row.assignee}`.toLowerCase().includes(query)
  return matched && (status.value === 'all' || row.status === status.value)
}))
const labelOf = (options: { label: string; value: string }[], value: string) => options.find((item) => item.value === value)?.label ?? value
const columns = computed<DataTableColumns<Ticket>>(() => {
  const base: DataTableColumns<Ticket> = [
    { title: '标题', key: 'title' },
    { title: '客户', key: 'customer' },
    { title: '优先级', key: 'priority', width: 90, render: (row) => labelOf(priorities, row.priority) },
    { title: '状态', key: 'status', width: 100, render: (row) => h(NTag, { size: 'small', bordered: false, type: statusType[row.status] }, { default: () => labelOf(statuses, row.status) }) },
    { title: '处理人', key: 'assignee', width: 110 },
    { title: '更新', key: 'updatedAt', width: 160, render: (row) => formatDateTime(row.updatedAt) },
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
  try { rows.value = await api.listTickets() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { title: '', customer: '', priority: 'normal', status: 'open', assignee: session.current?.user.name ?? '', summary: '' })
  show.value = true
}
function openEdit(row: Ticket) {
  editingId.value = row.id
  Object.assign(form, row)
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveTicket({ ...form }, editingId.value ?? undefined)
    message.success('工单已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: Ticket) {
  dialog.warning({
    title: '删除工单', content: `确定删除「${row.title}」？`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteTicket(row.id); message.success('工单已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="服务工单" description="把客户问题记下来，处理完再改成已完成。">
      <template #actions><n-button v-can="'tickets:write'" type="primary" @click="openCreate">新建工单</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters">
        <n-input v-model:value="keyword" clearable placeholder="搜索标题、客户或处理人" style="width: 240px;" />
        <n-select v-model:value="status" style="width: 140px;" :options="[{ label: '全部状态', value: 'all' }, ...statuses]" />
      </div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: Ticket) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="980" />
    </article>
    <n-drawer v-model:show="show" :width="460">
      <n-drawer-content :title="editingId ? '编辑工单' : '新建工单'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="标题" path="title" :rule="{ required: true, message: '请填写标题', trigger: 'blur' }"><n-input v-model:value="form.title" maxlength="40" /></n-form-item>
          <n-form-item label="客户" path="customer" :rule="{ required: true, message: '请填写客户', trigger: 'blur' }"><n-input v-model:value="form.customer" maxlength="40" /></n-form-item>
          <n-form-item label="优先级"><n-select v-model:value="form.priority" :options="priorities" /></n-form-item>
          <n-form-item label="状态"><n-select v-model:value="form.status" :options="statuses" /></n-form-item>
          <n-form-item label="处理人" path="assignee" :rule="{ required: true, message: '请填写处理人', trigger: 'blur' }"><n-input v-model:value="form.assignee" maxlength="32" /></n-form-item>
          <n-form-item label="说明" path="summary" :rule="{ required: true, message: '请填写说明', trigger: 'blur' }"><n-input v-model:value="form.summary" type="textarea" maxlength="200" /></n-form-item>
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
