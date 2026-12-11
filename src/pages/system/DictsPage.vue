<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NSelect, NSwitch, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type DictItem } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'dicts' })

const preference = usePreferenceStore()
const session = useSessionStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const typeFilter = ref('all')
const rows = ref<DictItem[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ type: 'region', label: '', value: '', enabled: true })
const writable = computed(() => hasPermission(session.permissions, 'dicts:write'))
const typeOptions = computed(() => ['all', ...new Set(rows.value.map((item) => item.type))].map((value) => ({ label: value === 'all' ? '全部类型' : value, value })))
const filtered = computed(() => rows.value.filter((row) => typeFilter.value === 'all' || row.type === typeFilter.value))
const columns = computed<DataTableColumns<DictItem>>(() => {
  const base: DataTableColumns<DictItem> = [
    { title: '类型', key: 'type', width: 140 },
    { title: '显示名', key: 'label' },
    { title: '存储值', key: 'value' },
    { title: '启用', key: 'enabled', width: 90, render: (row) => h(NTag, { size: 'small', bordered: false, type: row.enabled ? 'success' : 'default' }, { default: () => (row.enabled ? '启用' : '停用') }) },
  ]
  if (writable.value) {
    base.push({
      title: '操作', key: 'actions', width: 140,
      render: (row) => h('div', { class: 'qa-row-actions' }, [
        h(NButton, { text: true, type: 'primary', onClick: () => openEdit(row) }, { default: () => '编辑' }),
        h(NButton, { text: true, type: 'error', disabled: row.locked, onClick: () => remove(row) }, { default: () => '删除' }),
      ]),
    })
  }
  return base
})

async function load() {
  loading.value = true
  try { rows.value = await api.listDicts() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  Object.assign(form, { type: typeFilter.value === 'all' ? 'region' : typeFilter.value, label: '', value: '', enabled: true })
  show.value = true
}
function openEdit(row: DictItem) {
  editingId.value = row.id
  Object.assign(form, { type: row.type, label: row.label, value: row.value, enabled: row.enabled })
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveDict({ ...form }, editingId.value ?? undefined)
    message.success('字典项已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: DictItem) {
  dialog.warning({
    title: '删除字典项', content: `确定删除 ${row.label}？`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteDict(row.id); message.success('字典项已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="数据字典" description="类型和存储值用小写英文。内置项可以改显示名，但不能删除。">
      <template #actions><n-button v-can="'dicts:write'" type="primary" @click="openCreate">新建字典项</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters"><n-select v-model:value="typeFilter" :options="typeOptions" style="width: 180px;" /></div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: DictItem) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" />
    </article>
    <n-drawer v-model:show="show" :width="420">
      <n-drawer-content :title="editingId ? '编辑字典项' : '新建字典项'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="类型" path="type" :rule="{ required: true, message: '请填写类型', trigger: 'blur' }"><n-input v-model:value="form.type" maxlength="24" /></n-form-item>
          <n-form-item label="显示名" path="label" :rule="{ required: true, message: '请填写显示名', trigger: 'blur' }"><n-input v-model:value="form.label" maxlength="24" /></n-form-item>
          <n-form-item label="存储值" path="value" :rule="{ required: true, message: '请填写存储值', trigger: 'blur' }"><n-input v-model:value="form.value" maxlength="32" /></n-form-item>
          <n-form-item label="启用"><n-switch v-model:value="form.enabled" /></n-form-item>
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
