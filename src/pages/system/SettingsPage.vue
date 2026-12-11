<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, reactive, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Setting } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'settings' })

const preference = usePreferenceStore()
const session = useSessionStore()
const dialog = useDialog()
const message = useMessage()
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const locked = ref(false)
const rows = ref<Setting[]>([])
const formRef = ref<FormInst | null>(null)
const form = reactive({ key: '', name: '', value: '', remark: '' })
const writable = computed(() => hasPermission(session.permissions, 'settings:write'))
const columns = computed<DataTableColumns<Setting>>(() => {
  const base: DataTableColumns<Setting> = [
    { title: '参数', key: 'name', render: (row) => row.locked ? `${row.name}` : row.name },
    { title: '键', key: 'key' },
    { title: '值', key: 'value' },
    { title: '说明', key: 'remark' },
    { title: '内置', key: 'locked', width: 80, render: (row) => row.locked ? h(NTag, { size: 'small', bordered: false }, { default: () => '内置' }) : '—' },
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
  try { rows.value = await api.listSettings() } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}
function openCreate() {
  editingId.value = null
  locked.value = false
  Object.assign(form, { key: '', name: '', value: '', remark: '' })
  show.value = true
}
function openEdit(row: Setting) {
  editingId.value = row.id
  locked.value = row.locked
  Object.assign(form, { key: row.key, name: row.name, value: row.value, remark: row.remark })
  show.value = true
}
async function save() {
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveSetting({ ...form }, editingId.value ?? undefined)
    message.success('参数已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}
function remove(row: Setting) {
  dialog.warning({
    title: '删除参数', content: `确定删除 ${row.name}？`, positiveText: '删除', negativeText: '取消',
    onPositiveClick: async () => {
      try { await api.deleteSetting(row.id); message.success('参数已删除'); await load() } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}
onMounted(load)
</script>

<template>
  <section class="qa-page">
    <PageHeader title="系统参数" description="参数值保存在演示数据里。内置参数可以改值，不能删除，也不能改键。">
      <template #actions><n-button v-can="'settings:write'" type="primary" @click="openCreate">新建参数</n-button></template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <n-data-table :columns="columns" :data="rows" :loading="loading" :row-key="(row: Setting) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="860" />
    </article>
    <n-drawer v-model:show="show" :width="440">
      <n-drawer-content :title="editingId ? '编辑参数' : '新建参数'" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item label="参数键" path="key" :rule="{ required: true, message: '请填写参数键', trigger: 'blur' }"><n-input v-model:value="form.key" maxlength="40" :disabled="locked" placeholder="例如 site.name" /></n-form-item>
          <n-form-item label="名称" path="name" :rule="{ required: true, message: '请填写名称', trigger: 'blur' }"><n-input v-model:value="form.name" maxlength="24" /></n-form-item>
          <n-form-item label="值" path="value" :rule="{ required: true, message: '请填写值', trigger: 'blur' }"><n-input v-model:value="form.value" maxlength="80" /></n-form-item>
          <n-form-item label="说明"><n-input v-model:value="form.remark" maxlength="80" /></n-form-item>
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
