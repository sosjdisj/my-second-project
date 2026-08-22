import { useUserStore } from '@/stores/user'

// 按钮级权限判断 composable
// 用法：const { hasPermission } = usePermission()
//   v-if="hasPermission('permission:add')"            // 单值
//   :show-add="hasPermission(['permission:add', 'permission:manage'])"  // 任一命中即通过
export function usePermission() {
  const userStore = useUserStore()

  const hasPermission = (code: string | string[]) => {
    return userStore.hasPermission(code)
  }

  return { hasPermission }
}
