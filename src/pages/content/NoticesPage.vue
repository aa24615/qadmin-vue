<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Notice, type NoticeCategory, type NoticeStatus } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'notices' })

const categories = [
  { label: '产品', value: 'product' },
  { label: '运营', value: 'ops' },
  { label: '人事', value: 'hr' },
]
const statuses = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
]
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const rows = ref<Notice[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ title: '', category: 'ops' as NoticeCategory, status: 'draft' as NoticeStatus, body: '' })
const session = useSessionStore()
const writable = computed(() => hasPermission(session.permissions, 'notices:write'))
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return rows.value.filter((row) => !query || `${row.title} ${row.author}`.toLowerCase().includes(query))
})
const labelOf = (options: { label: string; value: string }[], value: string) => options.find((item) => item.value === value)?.label ?? value
const columns = computed<DataTableColumns<Notice>>(() => {
  const base: DataTableColumns<Notice> = [
    { title: '标题', key: 'title' },
    { title: '栏目', key: 'category', width: 90, render: (row) => labelOf(categories, row.category) },
    { title: '状态', key: 'status', width: 100, render: (row) => h(NTag, { size: 'small', bordered: false, type: row.status === 'published' ? 'success' : 'warning' }, { default: () => labelOf(statuses, row.status) }) },
    { title: '作者', key: 'author', width: 110 },
    { title: '更新', key: 'updatedAt', width: 160, render: (row) => formatDateTime(row.updatedAt) },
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
  try { rows.value = await api.listNotices() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { title: '', category: 'ops', status: 'draft', body: '' })
  show.value = true
}
function openEdit(row: Notice) {
  editingId.value = row.id
  Object.assign(form, row)
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveNotice({ ...form }, editingId.value ?? undefined)
    message.success('公告已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: Notice) {
  dialog.warning({
    title: '删除公告', content: `确定删除「${row.title}」？`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteNotice(row.id); message.success('公告已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="通知公告" description="先存成草稿，确认后再发布。">
      <template #actions><n-button v-can="'notices:write'" type="primary" @click="openCreate">新建公告</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters"><n-input v-model:value="keyword" clearable placeholder="搜索标题或作者" style="width: 240px;" /></div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: Notice) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="860" />
    </article>
    <n-drawer v-model:show="show" :width="480">
      <n-drawer-content :title="editingId ? '编辑公告' : '新建公告'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="标题" path="title" :rule="{ required: true, message: '请填写标题', trigger: 'blur' }"><n-input v-model:value="form.title" maxlength="40" /></n-form-item>
          <n-form-item label="栏目"><n-select v-model:value="form.category" :options="categories" /></n-form-item>
          <n-form-item label="状态"><n-select v-model:value="form.status" :options="statuses" /></n-form-item>
          <n-form-item label="正文" path="body" :rule="{ required: true, message: '请填写正文', trigger: 'blur' }"><n-input v-model:value="form.body" type="textarea" maxlength="500" :autosize="{ minRows: 5, maxRows: 10 }" /></n-form-item>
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
