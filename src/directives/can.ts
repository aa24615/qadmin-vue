import type { Directive } from 'vue'
import { hasPermission, type Permission } from '@/core/permission'
import { useSessionStore } from '@/stores/session'

export const canDirective: Directive<HTMLElement, Permission> = {
  mounted(element, binding) {
    const session = useSessionStore()
    if (!hasPermission(session.permissions, binding.value)) element.remove()
  },
}
