import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api } from '@/api'
import { errorMessage, type Session } from '@/api/types'
import type { Permission } from '@/core/permission'

export const useSessionStore = defineStore('session', () => {
  const current = ref<Session | null>(null)
  const ready = ref(false)
  const lastError = ref('')
  const permissions = computed<Permission[]>(() => current.value?.permissions ?? [])

  async function restore() {
    if (ready.value) return current.value
    try {
      current.value = await api.getSession()
    } catch (error) {
      current.value = null
      lastError.value = errorMessage(error)
    } finally {
      ready.value = true
    }
    return current.value
  }

  async function login(username: string, password: string) {
    lastError.value = ''
    current.value = await api.login({ username, password })
    ready.value = true
    return current.value
  }

  async function logout() {
    await api.logout()
    current.value = null
    ready.value = true
  }

  function clear() {
    current.value = null
    ready.value = true
  }

  function apply(next: Session) {
    current.value = next
  }

  return { current, ready, lastError, permissions, restore, login, logout, clear, apply }
})
