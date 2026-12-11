<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NInputNumber, NSelect, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type FileKind, type FileRecord } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { formatDateTime } from '@/core/format'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'files' })

const kinds = [
  { label: '图片', value: 'image' },
  { label: '表格', value: 'sheet' },
  { label: '文档', value: 'doc' },
  { label: '其他', value: 'other' },
]
const preference = usePreferenceStore()
const session = useSessionStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const rows = ref<FileRecord[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ name: '', kind: 'doc' as FileKind, sizeKb: 1 })
const canWrite = computed(() => hasPermission(session.permissions, 'files:write'))
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  return rows.value.filter((row) => !query || `${row.name} ${row.owner}`.toLowerCase().includes(query))
})
const kindLabel = (value: string) => kinds.find((item) => item.value === value)?.label ?? value
const columns = computed<DataTableColumns<FileRecord>>(() => {
  const base: DataTableColumns<FileRecord> = [
    { title: '文件名', key: 'name' },
    { title: '类型', key: 'kind', width: 90, render: (row) => kindLabel(row.kind) },
    { title: '大小', key: 'sizeKb', width: 120, render: (row) => row.sizeKb >= 1024 ? `${(row.sizeKb / 1024).toFixed(1)} MB` : `${row.sizeKb} KB` },
    { title: '登记人', key: 'owner', width: 110 },
    { title: '时间', key: 'createdAt', width: 160, render: (row) => formatDateTime(row.createdAt) },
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
  try { rows.value = await api.listFiles() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { name: '', kind: 'doc', sizeKb: 1 })
  show.value = true
}
function openEdit(row: FileRecord) {
  editingId.value = row.id
  Object.assign(form, { name: row.name, kind: row.kind, sizeKb: row.sizeKb })
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveFile({ ...form, sizeKb: Number(form.sizeKb) }, editingId.value ?? undefined)
    message.success('文件记录已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: FileRecord) {
  dialog.warning({
    title: '删除文件记录', content: `确定删除「${row.name}」？文件本体本来就没有保存在这里。`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteFile(row.id); message.success('文件记录已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="文件登记" description="只记录文件名、类型和大小，不会上传或保存文件内容。">
      <template #actions><n-button v-can="'files:write'" type="primary" @click="openCreate">登记文件</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters"><n-input v-model:value="keyword" clearable placeholder="搜索文件名或登记人" style="width: 240px;" /></div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: FileRecord) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="820" />
    </article>
    <n-drawer v-model:show="show" :width="420">
      <n-drawer-content :title="editingId ? '编辑文件记录' : '登记文件'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="文件名" path="name" :rule="{ required: true, message: '请填写文件名', trigger: 'blur' }"><n-input v-model:value="form.name" maxlength="60" /></n-form-item>
          <n-form-item label="类型"><n-select v-model:value="form.kind" :options="kinds" /></n-form-item>
          <n-form-item label="大小（KB）" path="sizeKb" :rule="{ required: true, type: 'number', message: '请填写大小', trigger: 'blur' }"><n-input-number v-model:value="form.sizeKb" :min="1" :max="1048576" style="width: 100%;" /></n-form-item>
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
