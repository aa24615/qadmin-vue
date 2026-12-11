<script setup lang="ts">
import { NButton, NSwitch, useDialog, useMessage } from 'naive-ui'
import { demoMode, resetDemoData } from '@/api'
import PageHeader from '@/components/PageHeader.vue'
import { primaryPresets, type Appearance, type NavMode, type PrimaryId } from '@/core/theme'
import { usePreferenceStore } from '@/stores/preference'

defineOptions({ name: 'preferences' })

const version = __APP_VERSION__
const preference = usePreferenceStore()
const dialog = useDialog()
const message = useMessage()
const appearances: { id: Appearance; label: string }[] = [
  { id: 'light', label: '浅色' },
  { id: 'dark', label: '深色' },
  { id: 'system', label: '跟随系统' },
]
const navs: { id: NavMode; label: string; tip: string }[] = [
  { id: 'rail', label: '双轨', tip: '窄轨选模块，旁边列页面' },
  { id: 'classic', label: '侧栏', tip: '分组放在同一条侧栏里' },
  { id: 'top', label: '顶栏', tip: '页面链接放在顶部' },
]

function choosePrimary(id: PrimaryId) {
  preference.primary = id
}

function resetDemo() {
  dialog.warning({
    title: '恢复演示数据',
    content: '会清除这台浏览器里改过的用户、角色和日志，然后重新载入。',
    positiveText: '恢复',
    negativeText: '取消',
    onPositiveClick: () => {
      if (!resetDemoData()) {
        message.warning('当前连接的是真实接口，没有本地演示数据可恢复。')
        return
      }
      window.location.reload()
    },
  })
}
</script>

<template>
  <section class="qa-page">
    <PageHeader title="界面偏好" description="这些选择保存在当前浏览器，不影响其他成员。" />
    <article class="qa-card qa-card-pad">
      <h2 class="qa-section-title">外观</h2>
      <div class="qa-filters">
        <n-button v-for="item in appearances" :key="item.id" :type="preference.appearance === item.id ? 'primary' : 'default'" @click="preference.appearance = item.id">{{ item.label }}</n-button>
      </div>
      <div class="qa-filters">
        <button v-for="item in primaryPresets" :key="item.id" type="button" :aria-label="item.label" :style="{ width: '28px', height: '28px', borderRadius: '50%', border: preference.primary === item.id ? '2px solid var(--qa-text)' : '2px solid transparent', background: item.hex }" @click="choosePrimary(item.id)" />
      </div>
    </article>
    <article class="qa-card qa-card-pad">
      <h2 class="qa-section-title">导航</h2>
      <div class="qa-filters">
        <n-button v-for="item in navs" :key="item.id" :type="preference.nav === item.id ? 'primary' : 'default'" @click="preference.nav = item.id">{{ item.label }}</n-button>
      </div>
      <p class="qa-muted">{{ navs.find((item) => item.id === preference.nav)?.tip }}</p>
    </article>
    <article class="qa-card qa-card-pad">
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>显示页签<small class="qa-muted" style="display: block;">记住打开过的页面，固定页不能关闭。</small></span>
        <n-switch v-model:value="preference.showTabs" />
      </div>
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>紧凑表格<small class="qa-muted" style="display: block;">用户、角色和日志使用更小的行高。</small></span>
        <n-switch v-model:value="preference.compact" />
      </div>
      <div style="display: flex; justify-content: space-between; gap: 12px; padding: 6px 0;">
        <span>内容水印<small class="qa-muted" style="display: block;">用当前姓名铺在页面上，不挡住点击。</small></span>
        <n-switch v-model:value="preference.watermark" />
      </div>
    </article>
    <article v-if="demoMode" class="qa-card qa-card-pad">
      <h2 class="qa-section-title">演示数据</h2>
      <p class="qa-muted">用户、角色和日志的改动都在本地。恢复后会回到初始名单。</p>
      <n-button style="margin-top: 8px;" @click="resetDemo">恢复初始数据</n-button>
    </article>
    <p class="qa-muted">版本 {{ version }}</p>
  </section>
</template>
