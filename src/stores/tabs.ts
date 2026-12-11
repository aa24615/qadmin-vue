import { defineStore } from 'pinia'
import { computed, nextTick, ref } from 'vue'

export interface TabItem {
  name: string
  path: string
  title: string
  affix?: boolean
}

export const useTabStore = defineStore('tabs', () => {
  const items = ref<TabItem[]>([])
  const paused = ref<string[]>([])
  const cached = computed(() => items.value.map((item) => item.name).filter((name) => !paused.value.includes(name)))

  function open(tab: TabItem) {
    if (!items.value.some((item) => item.path === tab.path)) items.value.push(tab)
  }

  function close(path: string) {
    const index = items.value.findIndex((item) => item.path === path)
    const tab = items.value[index]
    if (!tab || tab.affix) return null
    items.value.splice(index, 1)
    const next = items.value[index] ?? items.value[index - 1]
    return next?.path ?? '/overview'
  }

  function closeOthers(path: string) {
    items.value = items.value.filter((item) => item.affix || item.path === path)
  }

  function closeAll() {
    items.value = items.value.filter((item) => item.affix)
    return items.value[0]?.path ?? '/overview'
  }

  async function refresh(name: string) {
    paused.value = [...paused.value, name]
    await nextTick()
    paused.value = paused.value.filter((item) => item !== name)
  }

  function reset() {
    items.value = []
    paused.value = []
  }

  return { items, cached, open, close, closeOthers, closeAll, refresh, reset }
})
