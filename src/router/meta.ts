import type { Permission } from '@/core/permission'

export {}

declare module 'vue-router' {
  interface RouteMeta {
    title?: string
    public?: boolean
    hideInTab?: boolean
    affix?: boolean
    permission?: Permission
  }
}
