import { ref } from 'vue'
import { defineStore } from 'pinia'

export const useUserStore = defineStore('user', () => {
  const adminToken = ref<string | null>('')
  const username = ref<string | null>(null)
  const avatar = ref<string | null>(null)

  // 设置用户信息（登录或续签时调用）
  const setUserInfo = (token: string, name: string, userAvatar: string) => {
    adminToken.value = token
    username.value = name
    avatar.value = userAvatar
  }

  // 清除用户信息（退出登录时调用）
  const clearUserInfo = () => {
    adminToken.value = ''
    username.value = null
    avatar.value = null
  }

  return {
    adminToken,
    username,
    avatar,
    setUserInfo,
    clearUserInfo
  }
})