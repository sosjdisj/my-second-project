import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', () => {
  const adminToken = ref<string | null>('')
  const username = ref<string | null>(null)
  const avatar = ref<string | null>(null)
  // 当前用户拥有的权限码列表（string[]，来自后端 Permission.permissionCode）
  const permissions = ref<string[]>([])
  // 权限数据是否已从后端加载完成：用于区分"未加载"与"已加载但为空"
  const permissionsLoaded = ref(false)

  // 设置用户信息（登录或 verify 续签时调用）
  const setUserInfo = (
    token: string,
    name: string,
    userAvatar: string,
    userPermissions: string[] = []
  ) => {
    adminToken.value = token
    username.value = name
    avatar.value = userAvatar
    permissions.value = userPermissions
    permissionsLoaded.value = true
  }

  // 判断当前用户是否拥有指定权限码（支持单值或数组，命中任一即通过）
  // 权限未加载时不拦截（兼容旧接口），加载后默认拒绝
  const hasPermission = (code: string | string[]) => {
    if (!permissionsLoaded.value) return true
    if (permissions.value.length === 0) return false
    const codes = Array.isArray(code) ? code : [code]
    return codes.some(c => permissions.value.includes(c))
  }

  // 清除用户信息（退出登录时调用）
  const clearUserInfo = () => {
    adminToken.value = ''
    username.value = null
    avatar.value = null
    permissions.value = []
    permissionsLoaded.value = false
  }

  return {
    adminToken,
    username,
    avatar,
    permissions,
    permissionsLoaded,
    setUserInfo,
    clearUserInfo,
    hasPermission
  }
})