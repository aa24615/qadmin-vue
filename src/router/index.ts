import { createRouter, createWebHistory, isNavigationFailure } from 'vue-router'
import { formatDocumentTitle } from '@/core/i18n'
import { hasPermission } from '@/core/permission'
import { landingPath, moduleByPath, protectedPaths } from '@/core/modules'
import { useMenuStore } from '@/stores/menu'
import { usePreferenceStore } from '@/stores/preference'
import { useSessionStore } from '@/stores/session'
import { useTabStore } from '@/stores/tabs'
import { accessReady, resetAccess, setupAccess } from './access'
import './meta'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/pages/login/LoginPage.vue'),
      meta: { title: '登录', public: true, hideInTab: true },
    },
    {
      path: '/',
      name: 'root',
      component: () => import('@/layouts/AdminLayout.vue'),
      children: [
        {
          path: '/403',
          name: 'forbidden',
          component: () => import('@/pages/exception/ForbiddenPage.vue'),
          meta: { title: '无权访问', hideInTab: true },
        },
      ],
    },
  ],
})

router.beforeEach(async (to) => {
  const session = useSessionStore()
  if (!session.ready) await session.restore()

  if (to.name === 'login') {
    if (session.current) return landingPath(session.permissions)
    return true
  }

  if (!session.current) {
    return { path: '/login', query: to.fullPath === '/' ? {} : { redirect: to.fullPath } }
  }

  const menu = useMenuStore()
  if (!menu.ready) await menu.load()

  if (!accessReady()) {
    setupAccess(router)
    const nextPath = to.path === '/' ? landingPath(session.permissions) : to.path
    return { path: nextPath, query: to.query, hash: to.hash, replace: true }
  }

  if (to.path === '/') return landingPath(session.permissions)
  if (menu.hidden.includes(to.path) && !protectedPaths.includes(to.path)) return { path: landingPath(session.permissions), replace: true }
  const item = moduleByPath(to.path)
  if (item && !hasPermission(session.permissions, item.permission)) return { path: '/403', replace: true }
  return true
})

router.afterEach((to, _from, failure) => {
  if (isNavigationFailure(failure)) return
  const title = typeof to.meta.title === 'string' ? to.meta.title : ''
  document.title = formatDocumentTitle(usePreferenceStore().locale, to)
  if (to.meta.hideInTab || to.name === 'login' || to.name === 'root' || !to.name) return
  if (!to.matched.some((record) => record.name === 'root')) return
  useTabStore().open({
    name: String(to.name),
    path: to.path,
    title: title || String(to.name),
    affix: Boolean(to.meta.affix),
  })
})

export function leaveWorkspace() {
  resetAccess()
  useTabStore().reset()
  useMenuStore().reset()
}

export default router
