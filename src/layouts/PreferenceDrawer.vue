<script setup lang="ts">
import { NButton, NDrawer, NDrawerContent, NSwitch } from 'naive-ui'
import { primaryPresets, type Appearance, type NavMode, type PrimaryId } from '@/core/theme'
import { usePreferenceStore } from '@/stores/preference'
import { useRouter } from 'vue-router'

const preference = usePreferenceStore()
const router = useRouter()
const appearances: { id: Appearance; label: string }[] = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
  { id: 'system', label: '跟随系统' },
]
const navs: { id: NavMode; label: string }[] = [
  { id: 'rail', label: '双轨' },
  { id: 'classic', label: '侧栏' },
  { id: 'top', label: '顶栏' },
]

function choosePrimary(id: PrimaryId) {
  preference.primary = id
}
</script>

<template>
  <n-drawer v-model:show="preference.drawerOpen" :width="360" placement="right">
    <n-drawer-content title="界面设置" closable>
      <h3 class="qa-section-title">外观</h3>
      <div class="qa-filters">
        <n-button v-for="item in appearances" :key="item.id" size="small" :type="preference.appearance === item.id ? 'primary' : 'default'" @click="preference.appearance = item.id">{{ item.label }}</n-button>
      </div>
      <div class="qa-filters">
        <button v-for="item in primaryPresets" :key="item.id" type="button" :aria-label="item.label" :style="{ width: '28px', height: '28px', borderRadius: '50%', border: preference.primary === item.id ? '2px solid var(--qa-text)' : '2px solid transparent', background: item.hex }" @click="choosePrimary(item.id)" />
      </div>
      <h3 class="qa-section-title">导航</h3>
      <div class="qa-filters">
        <n-button v-for="item in navs" :key="item.id" size="small" :type="preference.nav === item.id ? 'primary' : 'default'" @click="preference.nav = item.id">{{ item.label }}</n-button>
      </div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>页签</span><n-switch v-model:value="preference.showTabs" /></div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>紧凑表格</span><n-switch v-model:value="preference.compact" /></div>
      <div style="display: flex; justify-content: space-between; padding: 10px 0;"><span>水印</span><n-switch v-model:value="preference.watermark" /></div>
      <n-button style="margin-top: 12px;" block @click="preference.drawerOpen = false; router.push('/account/preferences')">打开完整偏好</n-button>
    </n-drawer-content>
  </n-drawer>
</template>
