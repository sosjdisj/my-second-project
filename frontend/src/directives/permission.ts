import type { Directive, DirectiveBinding } from 'vue'
import { useUserStore } from '@/stores/user'

// v-permission 指令：根据当前用户权限码控制元素显隐
// 用法：
//   v-permission="'permission:add'"                              // 单个权限码
//   v-permission="['permission:add', 'permission:manage']"       // 任一命中即显示
// 未命中时直接从 DOM 移除元素，无法通过控制台修改样式绕过
export const permission: Directive = {
  mounted(el: HTMLElement, binding: DirectiveBinding) {
    const { value } = binding
    if (!value) return

    const userStore = useUserStore()
    // 权限数据未加载时不拦截，避免页面初始渲染时误删元素
    if (!userStore.permissionsLoaded) return

    const codes: string[] = Array.isArray(value) ? value : [value]
    const hasAny = codes.some(c => userStore.permissions.includes(c))
    if (!hasAny) {
      el.parentNode?.removeChild(el)
    }
  }
}
