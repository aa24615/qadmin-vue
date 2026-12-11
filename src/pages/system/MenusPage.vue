<script setup lang="ts">
import { NDataTable, NSwitch, NTag, useMessage } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import { computed, h } from 'vue'
import PageHeader from '@/components/PageHeader.vue'
import { errorMessage } from '@/api/types'
import { groupMeta, modules, protectedPaths, type AdminModule } from '@/core/modules'
import { useMenuStore } from '@/stores/menu'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'menus' })

const preference = usePreferenceStore()
const menu = useMenuStore()
const message = useMessage()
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
  {
    title: '导航中显示',
    key: 'visible',
    width: 120,
    render: (row) => h(NSwitch, {
      value: protectedPaths.includes(row.path) || !menu.hidden.includes(row.path),
      disabled: protectedPaths.includes(row.path),
      onUpdateValue: async (visible: boolean) => {
        try {
          await menu.setVisible(row.path, visible)
        } catch (reason) {
          message.error(errorMessage(reason))
        }
      },
    }),
  },
]
</script>

<template>
  <section class="qa-page">
    <PageHeader title="菜单" description="关闭后，这个页面会从导航和搜索里消失。概览、消息、个人中心、偏好和本页不能关。" />
    <article class="qa-card qa-card-pad">
      <n-data-table :columns="columns" :data="rows" :row-key="(row: AdminModule) => row.path" :pagination="{ pageSize: 12 }" :size="preference.compact ? 'small' : 'medium'" :scroll-x="860" />
    </article>
  </section>
</template>
