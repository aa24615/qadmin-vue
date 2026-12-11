import { browserStorage } from '@/core/storage'
import { clearDemoDatabase, createDemoApi } from './demo'
import { createHttpApi } from './http'
import type { AdminApi } from './types'

const baseUrl = import.meta.env.VITE_API_BASE_URL?.trim() ?? ''

export const demoMode = baseUrl.length === 0
export const api: AdminApi = demoMode ? createDemoApi(browserStorage) : createHttpApi(baseUrl)

export function resetDemoData() {
  if (!demoMode) return false
  clearDemoDatabase(browserStorage)
  return true
}
