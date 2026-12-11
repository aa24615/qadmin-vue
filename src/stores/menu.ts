import { defineStore } from 'pinia'
import { ref } from 'vue'
import { api } from '@/api'

export const useMenuStore = defineStore('menu', () => {
  const hidden = ref<string[]>([])
  const ready = ref(false)

  async function load() {
    try {
      hidden.value = await api.listHiddenMenus()
    } catch {
      hidden.value = []
    } finally {
      ready.value = true
    }
    return hidden.value
  }

  async function setVisible(path: string, visible: boolean) {
    hidden.value = await api.setMenuVisible(path, visible)
    return hidden.value
  }

  function reset() {
    hidden.value = []
    ready.value = false
  }

  return { hidden, ready, load, setVisible, reset }
})
