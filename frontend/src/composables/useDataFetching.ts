/**
 * 数据获取组合式函数
 * @template T - 数据类型
 * @param cacheKey - 缓存键
 * @param apiPath - API路径
 * @returns 数据获取相关的状态和方法
 */
import { ref, onMounted } from 'vue'
import { usePageControl } from '@/composables/usePageControl'
import { get, useCacheWithPagination } from '@/services/apiUtils'
import { useCacheStore } from '@/stores/cache'

export function useDataFetching<T>(cacheKey: string, apiPath: string) {
  // 分页控制
  const { page, nextPage, resetSearch, isSearchMode } = usePageControl()
  // 数据数组
  const data = ref<T[]>([])
  // 分页信息
  const paginationInfo = ref({ page: 1, size: 10, total: 0 })
  const cacheStore = useCacheStore()

  /**
   * 获取分页数据
   * @returns 分页数据对象
   */
  const fetchData = async () => {

    if (isSearchMode.value) resetSearch()

    try {
      const paginatedData = await useCacheWithPagination(cacheKey, page.value, apiPath, page.value)
      // 保存分页信息
      if (paginatedData) {
        paginationInfo.value = {
          page: paginatedData.page || 1,
          size: paginatedData.size || 10,
          total: paginatedData.total || 0
        }
      }
      nextPage()
      return paginatedData
    } finally {
    }
  }

  /**
   * 搜索功能
   */
  const searchData = async <T extends Object>(filters: T, path: string) => {

    if (!isSearchMode.value) {
      resetSearch()
      isSearchMode.value = true
    }

    try {
      const result = await get(path, filters)
      if (result.success) {
        nextPage()
        return result.data.data
      }
    } finally {
    }
  }

  /**
   * 刷新数据 - 清除缓存、重置页码、重新获取
   */
  const refreshData = async () => {
    // 清除缓存
    cacheStore.clearCache(cacheKey)
    // 重置搜索状态
    resetSearch()
    // 重新获取数据
    const paginatedData = await useCacheWithPagination(cacheKey, page.value, apiPath, page.value)
    // 保存分页信息
    if (paginatedData) {
      paginationInfo.value = {
        page: paginatedData.page || 1,
        size: paginatedData.size || 10,
        total: paginatedData.total || 0
      }
    }
    nextPage()
    return paginatedData
  }

  return {
    data, // 数据数组
    fetchData, // 获取分页数据
    searchData,
    refreshData, // 刷新数据
    page,
    paginationInfo, // 分页信息
  }
}


