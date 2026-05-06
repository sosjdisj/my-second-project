import { describe, it, expect, vi, beforeEach } from 'vitest'
import { useDataFetching } from '@/composables/useDataFetching'
import { createTestPinia } from '@/__tests__/utils/test-utils'

// 模拟 apiUtils
vi.mock('@/services/apiUtils', () => ({
  get: vi.fn(),
  useCacheWithPagination: vi.fn(),
}))

import { get, useCacheWithPagination } from '@/services/apiUtils'

describe('useDataFetching', () => {
  beforeEach(() => {
    createTestPinia()
    vi.clearAllMocks()
  })

  it('应该使用默认值初始化', () => {
    const { data, page, paginationInfo } = useDataFetching('test_cache', '/api/test')

    expect(data.value).toEqual([])
    expect(page.value).toBe('1')
    expect(paginationInfo.value).toEqual({ page: 1, size: 10, total: 0 })
  })

  describe('fetchData', () => {
    it('应该获取数据并更新分页信息', async () => {
      const mockData = {
        page: 1,
        size: 10,
        total: 100,
        data: [{ id: 1, name: 'Test' }],
      }
      vi.mocked(useCacheWithPagination).mockResolvedValue(mockData)

      const { fetchData, paginationInfo, page } = useDataFetching('test_cache', '/api/test')
      await fetchData()

      expect(useCacheWithPagination).toHaveBeenCalledWith('test_cache', '1', '/api/test', '1')
      expect(paginationInfo.value).toEqual({
        page: 1,
        size: 10,
        total: 100,
      })
      expect(page.value).toBe('2') // nextPage 被调用
    })

    it('应该处理返回 null 的情况', async () => {
      vi.mocked(useCacheWithPagination).mockResolvedValue(null)

      const { fetchData, paginationInfo, page } = useDataFetching('test_cache', '/api/test')
      await fetchData()

      expect(paginationInfo.value).toEqual({ page: 1, size: 10, total: 0 })
      expect(page.value).toBe('2')
    })
  })

  describe('searchData', () => {
    it('应该执行搜索并返回数据', async () => {
      const mockResult = {
        data: [{ id: 1, name: 'Search Result' }],
        total: 1,
      }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockResult },
      })

      const { searchData, page } = useDataFetching('test_cache', '/api/test')
      const filters = { keyword: 'test' }
      const result = await searchData(filters, '/api/search')

      expect(get).toHaveBeenCalledWith('/api/search', filters)
      expect(result).toEqual(mockResult)
      expect(page.value).toBe('2')
    })

    it('应该处理搜索失败的情况', async () => {
      vi.mocked(get).mockResolvedValue({
        success: false,
        data: null,
      })

      const { searchData } = useDataFetching('test_cache', '/api/test')
      const filters = { keyword: 'test' }
      const result = await searchData(filters, '/api/search')

      expect(result).toBeUndefined()
    })
  })

  describe('refreshData', () => {
    it('应该清除缓存并重新获取数据', async () => {
      const mockData = {
        page: 1,
        size: 10,
        total: 100,
        data: [{ id: 1, name: 'Refreshed' }],
      }
      vi.mocked(useCacheWithPagination).mockResolvedValue(mockData)

      const { refreshData, paginationInfo } = useDataFetching('test_cache', '/api/test')

      await refreshData()

      expect(useCacheWithPagination).toHaveBeenCalledWith('test_cache', '1', '/api/test', '1')
      expect(paginationInfo.value).toEqual({
        page: 1,
        size: 10,
        total: 100,
      })
    })
  })

  describe('响应式', () => {
    it('data 应该是响应式数组', () => {
      const { data } = useDataFetching('test_cache', '/api/test')
      expect(Array.isArray(data.value)).toBe(true)
    })

    it('paginationInfo 应该是响应式对象', () => {
      const { paginationInfo } = useDataFetching('test_cache', '/api/test')
      expect(paginationInfo.value).toBeDefined()
      expect(paginationInfo.value.page).toBe(1)
    })
  })
})
