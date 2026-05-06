import { ref } from 'vue'
import { defineStore } from 'pinia'
import { get } from '@/services/apiUtils'
import { ElMessage } from 'element-plus'

export const useCounterStore = defineStore('counter', () => {
  const adminToken = ref<string | null>('')
  const toggle = ref<boolean>(true)

  const username = ref<string | null>(null)
  const avatar = ref<string | null>(null)

  const isOverlayModel = ref<boolean>(false)//文章列表图片预览模态框
  const isTreeholeModel = ref<boolean>(false)//树洞评论内容展示模态框
  const clickedImage = ref<string>('')//模态框显示的图片

  interface CacheItem<T = any> {
    data: T
    timestamp: number
  }

  const CACHE_EXPIRE: { [key in string]: number } = {
    frontend_article_data: 5 * 60 * 1000,
    tree_Hole_Bullet_Data: 5 * 60 * 1000,
    frontend_single_article_data: 5 * 60 * 1000,
    user_comment_data: 5 * 60 * 1000,
    tree_hole_audit_detail: 5 * 60 * 1000,
    tags_list: 5 * 60 * 1000,
    comment_list: 5 * 60 * 1000,
    user_management: 5 * 60 * 1000,
    role: 5 * 60 * 1000,
    menu_manage_list: 5 * 60 * 1000,
    permission_list: 5 * 60 * 1000,
    black_list: 5 * 60 * 1000,
  }

  const caches = ref<Record<string, Map<string, CacheItem>>>({
    frontend_article_data: new Map(),
    tree_Hole_Bullet_Data: new Map(),
    frontend_single_article_data: new Map(),
    user_comment_data: new Map(),
    tree_hole_audit_detail: new Map(),
    tags_list: new Map(),
    comment_list: new Map(),
    user_management: new Map(),
    role: new Map(),
    menu_manage_list: new Map(),
    permission_list: new Map(),
    black_list: new Map()
  })

  //缓存
  const setCache = async (type: string, key: string, path: string, page?: string) => {
    if (!caches.value[type]) return;

    const result = await get(path, { page })

    if (!result.success) return;

    caches.value[type].set(key, {
      data: result.data.data,
      timestamp: Date.now()
    })

    return result.data.data

  }

  //获取缓存
  const getCache = <T>(type: string, key: string) => {
    if (!caches.value[type]) return

    const cacheItem = caches.value[type].get(key)
    if (!cacheItem) return;

    const cachetime = CACHE_EXPIRE[type]
    if (cachetime && Date.now() - cachetime < cacheItem.timestamp) {
      return cacheItem.data
    }
    return;
  }

  const clearCache = (type: string) => {
    caches.value[type]?.clear()
  }

  return {
    adminToken, toggle, isOverlayModel, clickedImage,
    isTreeholeModel, avatar, username, getCache, setCache, clearCache
  }
})
