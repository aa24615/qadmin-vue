import type { Router } from 'vue-router'
import { modules } from '@/core/modules'

let removers: Array<() => void> = []
let ready = false

export function accessReady() {
  return ready
}

export function resetAccess() {
  removers.forEach((remove) => remove())
  removers = []
  ready = false
}

export function setupAccess(router: Router) {
  resetAccess()
  for (const item of modules) {
    removers.push(router.addRoute('root', {
      path: item.path,
      name: item.name,
      component: item.component,
      meta: {
        title: item.title,
        affix: item.pinned,
        permission: item.permission,
      },
    }))
  }
  removers.push(router.addRoute('root', {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/pages/exception/NotFoundPage.vue'),
    meta: { title: '页面不存在', hideInTab: true },
  }))
  ready = true
}
