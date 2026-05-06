import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useCounterStore } from '@/stores/counter'
import { createTestPinia } from '@/__tests__/utils/test-utils'

// 模拟 apiUtils
vi.mock('@/services/apiUtils', () => ({
  get: vi.fn(),
}))

import { get } from '@/services/apiUtils'

describe('useCounterStore', () => {
  beforeEach(() => {
    createTestPinia()
    vi.clearAllMocks()
  })

  it('应该使用默认值初始化', () => {
    const store = useCounterStore()

    expect(store.adminToken).toBe('')
    expect(store.toggle).toBe(true)
    expect(store.username).toBeNull()
    expect(store.avatar).toBeNull()
    expect(store.isOverlayModel).toBe(false)
    expect(store.isTreeholeModel).toBe(false)
    expect(store.clickedImage).toBe('')
  })

  describe('状态管理', () => {
    it('应该能够设置 adminToken', () => {
      const store = useCounterStore()
      store.adminToken = 'test-token'
      expect(store.adminToken).toBe('test-token')
    })

    it('应该能够设置 username', () => {
      const store = useCounterStore()
      store.username = 'testuser'
      expect(store.username).toBe('testuser')
    })

    it('应该能够设置 avatar', () => {
      const store = useCounterStore()
      store.avatar = 'https://example.com/avatar.png'
      expect(store.avatar).toBe('https://example.com/avatar.png')
    })

    it('应该能够设置 toggle', () => {
      const store = useCounterStore()
      store.toggle = false
      expect(store.toggle).toBe(false)
    })

    it('应该能够设置 isOverlayModel', () => {
      const store = useCounterStore()
      store.isOverlayModel = true
      expect(store.isOverlayModel).toBe(true)
    })

    it('应该能够设置 isTreeholeModel', () => {
      const store = useCounterStore()
      store.isTreeholeModel = true
      expect(store.isTreeholeModel).toBe(true)
    })

    it('应该能够设置 clickedImage', () => {
      const store = useCounterStore()
      store.clickedImage = 'https://example.com/image.png'
      expect(store.clickedImage).toBe('https://example.com/image.png')
    })
  })

  describe('缓存功能', () => {
    it('setCache 应该存储数据到缓存', async () => {
      const mockData = { items: [{ id: 1, name: 'Test' }] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      const result = await store.setCache('tags_list', 'page_1', '/api/tags', '1')

      expect(get).toHaveBeenCalledWith('/api/tags', { page: '1' })
      expect(result).toEqual(mockData)
    })

    it('setCache 不应该存储当请求失败时', async () => {
      vi.mocked(get).mockResolvedValue({
        success: false,
        data: null,
      })

      const store = useCounterStore()
      const result = await store.setCache('tags_list', 'page_1', '/api/tags', '1')

      expect(result).toBeUndefined()
    })

    it('setCache 不应该存储当缓存类型不存在时', async () => {
      const store = useCounterStore()
      const result = await store.setCache('nonexistent_type', 'key', '/api/test')

      expect(result).toBeUndefined()
    })

    it('getCache 应该返回缓存的数据', async () => {
      const mockData = { items: [{ id: 1, name: 'Test' }] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      await store.setCache('tags_list', 'page_1', '/api/tags', '1')

      const cachedData = store.getCache('tags_list', 'page_1')
      expect(cachedData).toEqual(mockData)
    })

    it('getCache 应该返回 undefined 当缓存不存在时', () => {
      const store = useCounterStore()
      const result = store.getCache('tags_list', 'nonexistent_key')
      expect(result).toBeUndefined()
    })

    it('getCache 应该返回 undefined 当缓存过期时', async () => {
      const mockData = { items: [{ id: 1, name: 'Test' }] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      await store.setCache('tags_list', 'page_1', '/api/tags', '1')

      // 模拟时间过去超过5分钟
      const futureTime = Date.now() + 6 * 60 * 1000
      vi.spyOn(Date, 'now').mockReturnValue(futureTime)

      const result = store.getCache('tags_list', 'page_1')
      expect(result).toBeUndefined()
    })

    it('clearCache 应该清除指定类型的缓存', async () => {
      const mockData = { items: [{ id: 1, name: 'Test' }] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      await store.setCache('tags_list', 'page_1', '/api/tags', '1')

      store.clearCache('tags_list')

      const result = store.getCache('tags_list', 'page_1')
      expect(result).toBeUndefined()
    })

    it('clearCache 应该处理不存在的缓存类型', () => {
      const store = useCounterStore()
      expect(() => store.clearCache('nonexistent_type')).not.toThrow()
    })
  })

  describe('缓存类型支持', () => {
    it('应该支持 tags_list 缓存类型', async () => {
      const mockData = { items: [] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      const result = await store.setCache('tags_list', 'key', '/api/test')
      expect(result).toEqual(mockData)
    })

    it('应该支持 user_management 缓存类型', async () => {
      const mockData = { items: [] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      const result = await store.setCache('user_management', 'key', '/api/test')
      expect(result).toEqual(mockData)
    })

    it('应该支持 role 缓存类型', async () => {
      const mockData = { items: [] }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const store = useCounterStore()
      const result = await store.setCache('role', 'key', '/api/test')
      expect(result).toEqual(mockData)
    })
  })
})
