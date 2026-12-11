<script setup lang="ts">
import { NDataTable, NTag } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { computed, h } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { groupMeta, modules, type AdminModule } from '@/core/modules'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'menus' })

const preference = usePreferenceStore()
const rows = computed(() => modules.filter((item) => item.name !== 'menus'))
const columns: DataTableColumns<AdminModule> = [
  { title: '分组', key: 'group', width: 120, render: (row) => groupMeta[row.group].label },
  { title: '名称', key: 'title' },
  { title: '路径', key: 'path' },
  { title: '说明', key: 'description', ellipsis: { tooltip: true } },
  {
    title: '权限',
    key: 'permission',
    width: 160,
    render: (row) => row.permission
      ? h(NTag, { size: 'small', bordered: false }, { default: () => row.permission })
      : '登录即可',
  },
]
</script>

<template>
  <section class="qa-page">
    <PageHeader title="菜单" description="这里列出已经登记的页面。要新增入口，请在模块表里增加一项，而不是在这个页面里手填。" />
    <article class="qa-card qa-card-pad">
      <n-data-table :columns="columns" :data="rows" :row-key="(row: AdminModule) => row.path" :pagination="{ pageSize: 12 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="860" />
    </article>
  </section>
</template>
