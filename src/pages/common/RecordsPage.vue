<script setup lang="ts">
import { NButton, NDataTable, NDrawer, NDrawerContent, NForm, NFormItem, NInput, NInputNumber, NSelect, NTag, useDialog, useMessage } from 'naive-ui'
import type { DataTableColumns, FormInst } from 'naive-ui'
import { computed, h, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { api } from '@/api'
import { errorMessage, type RecordRow } from '@/api/types'
import PageHeader from '@/components/PageHeader.vue'
import { resourceByKey, type FieldDef } from '@/core/resources'
import { hasPermission } from '@/core/permission'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'

defineOptions({ name: 'records' })

const route = useRoute()
const preference = usePreferenceStore()
const session = useSessionStore()
const dialog = useDialog()
const message = useMessage()
const spec = computed(() => resourceByKey(String(route.name)))
const loading = ref(false)
const saving = ref(false)
const show = ref(false)
const editingId = ref<string | null>(null)
const keyword = ref('')
const rows = ref<RecordRow[]>([])
const formRef = ref<FormInst | null>(null)
const form = ref<Record<string, string | number>>({})
const canWrite = computed(() => spec.value ? hasPermission(session.permissions, spec.value.write) : false)
const filtered = computed(() => {
  const query = keyword.value.trim().toLowerCase()
  if (!query) return rows.value
  return rows.value.filter((row) => Object.values(row).some((value) => String(value).toLowerCase().includes(query)))
})

function textValue(key: string) {
  return String(form.value[key] ?? '')
}
function setText(key: string, value: string) {
  form.value[key] = value
}
function numberValue(key: string) {
  const value = form.value[key]
  return typeof value === 'number' ? value : Number(value || 0)
}
function setNumber(key: string, value: number | null) {
  form.value[key] = value ?? 0
}
function optionLabel(field: FieldDef, value: string | number) {
  return field.options?.find((item) => item.value === value)?.label ?? String(value)
}

const columns = computed<DataTableColumns<RecordRow>>(() => {
  const current = spec.value
  if (!current) return []
  const base: DataTableColumns<RecordRow> = current.fields.map((field) => ({
    title: field.label,
    key: field.key,
    width: field.width,
    ellipsis: field.kind === 'textarea' ? { tooltip: true } : undefined,
    render: (row) => {
      const value = row[field.key]
      if (field.kind === 'select' && field.badge) {
        return h(NTag, { size: 'small', bordered: false }, { default: () => optionLabel(field, value ?? '') })
      }
      if (field.kind === 'select') return optionLabel(field, value ?? '')
      return String(value ?? '')
    },
  }))
  if (canWrite.value) {
    base.push({
      title: '操作',
      key: 'actions',
      width: 140,
      render: (row) => h('div', { class: 'qa-row-actions' }, [
        h(NButton, { text: true, type: 'primary', onClick: () => openEdit(row) }, { default: () => '编辑' }),
        h(NButton, { text: true, type: 'error', onClick: () => remove(row) }, { default: () => '删除' }),
      ]),
    })
  }
  return base
})

function blank() {
  const next: Record<string, string | number> = {}
  for (const field of spec.value?.fields ?? []) {
    if (field.kind === 'number') next[field.key] = field.min ?? 0
    else if (field.kind === 'select') next[field.key] = field.options?.[0]?.value ?? ''
    else next[field.key] = ''
  }
  form.value = next
}

async function load() {
  if (!spec.value) return
  loading.value = true
  try { rows.value = await api.listRecords(spec.value.key) } catch (reason) { message.error(errorMessage(reason)) } finally { loading.value = false }
}

function openCreate() {
  editingId.value = null
  blank()
  show.value = true
}

function openEdit(row: RecordRow) {
  editingId.value = row.id
  const next: Record<string, string | number> = {}
  for (const field of spec.value?.fields ?? []) next[field.key] = row[field.key] ?? ''
  form.value = next
  show.value = true
}

async function save() {
  if (!spec.value) return
  try { await formRef.value?.validate() } catch { return }
  saving.value = true
  try {
    await api.saveRecord(spec.value.key, { ...form.value }, editingId.value ?? undefined)
    message.success('已保存')
    show.value = false
    await load()
  } catch (reason) { message.error(errorMessage(reason)) } finally { saving.value = false }
}

function remove(row: RecordRow) {
  if (!spec.value) return
  const name = String(row[spec.value.nameKey] ?? row.id)
  dialog.warning({
    title: `删除${spec.value.title}`,
    content: `确定删除 ${name}？`,
    positiveText: '删除',
    negativeText: '取消',
    onPositiveClick: async () => {
      try {
        await api.deleteRecord(spec.value!.key, row.id)
        message.success('已删除')
        await load()
      } catch (reason) { message.error(errorMessage(reason)) }
    },
  })
}

onMounted(load)
</script>

<template>
  <section v-if="spec" class="qa-page">
    <PageHeader :title="spec.title" :description="spec.description">
      <template #actions>
        <n-button v-if="canWrite" type="primary" @click="openCreate">新建</n-button>
      </template>
    </PageHeader>
    <article class="qa-card qa-card-pad">
      <div class="qa-filters">
        <n-input v-model:value="keyword" clearable placeholder="搜索当前列表" style="width: 240px;" />
      </div>
      <n-data-table :columns="columns" :data="filtered" :loading="loading" :row-key="(row: RecordRow) => row.id" :pagination="{ pageSize: 8 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="860" />
    </article>
    <n-drawer v-model:show="show" :width="460">
      <n-drawer-content :title="editingId ? `编辑${spec.title}` : `新建${spec.title}`" closable>
        <n-form ref="formRef" :model="form" label-placement="top">
          <n-form-item v-for="field in spec.fields" :key="field.key" :label="field.label" :path="field.key" :rule="field.kind !== 'select' && field.kind !== 'number' ? { required: field.required ?? true, message: `请填写${field.label}`, trigger: 'blur' } : undefined">
            <n-input v-if="field.kind === 'text'" :value="textValue(field.key)" :maxlength="field.max" @update:value="setText(field.key, $event)" />
            <n-input v-else-if="field.kind === 'textarea'" :value="textValue(field.key)" type="textarea" :maxlength="field.max" :autosize="{ minRows: 3, maxRows: 8 }" @update:value="setText(field.key, $event)" />
            <n-input-number v-else-if="field.kind === 'number'" :value="numberValue(field.key)" :min="field.min ?? 0" :max="field.max" style="width: 100%;" @update:value="setNumber(field.key, $event)" />
            <n-select v-else :value="textValue(field.key)" :options="field.options" @update:value="setText(field.key, $event)" />
          </n-form-item>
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
