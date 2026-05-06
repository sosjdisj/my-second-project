import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  get,
  post,
  put,
  patch,
  Delete,
  useCacheWithPagination,
} from '@/services/apiUtils'
import { createTestPinia } from '@/__tests__/utils/test-utils'

// 模拟 axios service
vi.mock('@/services/axios', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}))

import service from '@/services/axios'

describe('apiUtils', () => {
  beforeEach(() => {
    createTestPinia()
    vi.clearAllMocks()
  })

  describe('get', () => {
    it('应该发送 GET 请求并返回成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          data: { items: [] },
          message: 'Success',
        },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      const result = await get('/api/test', { page: 1 })

      expect(service.get).toHaveBeenCalledWith('/api/test', { params: { page: 1 } })
      expect(result.success).toBe(true)
      expect(result.data).toEqual(mockResponse.data)
    })

    it('应该处理 status 200 的成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          status: 200,
          data: { items: [] },
        },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      const result = await get('/api/test')

      expect(result.success).toBe(true)
    })

    it('应该处理非 200 状态码', async () => {
      const mockResponse = {
        status: 500,
        data: {
          code: 500,
          message: 'Server Error',
        },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      const result = await get('/api/test')

      expect(result.success).toBe(false)
    })

    it('应该处理没有参数的情况', async () => {
      const mockResponse = {
        status: 200,
        data: { code: 200, data: [] },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      await get('/api/test')

      expect(service.get).toHaveBeenCalledWith('/api/test', { params: {} })
    })
  })

  describe('post', () => {
    it('应该发送 POST 请求并返回成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          data: { id: 1 },
          message: 'Created',
        },
      }
      vi.mocked(service.post).mockResolvedValue(mockResponse)

      const data = { name: 'Test' }
      const result = await post(data, '/api/test')

      expect(service.post).toHaveBeenCalledWith('/api/test', data)
      expect(result.success).toBe(true)
    })

    it('应该处理 POST 失败的情况', async () => {
      const mockResponse = {
        status: 400,
        data: {
          code: 400,
          message: 'Bad Request',
        },
      }
      vi.mocked(service.post).mockResolvedValue(mockResponse)

      const result = await post({}, '/api/test')

      expect(result.success).toBe(false)
    })
  })

  describe('put', () => {
    it('应该发送 PUT 请求并返回成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          message: 'Updated',
        },
      }
      vi.mocked(service.put).mockResolvedValue(mockResponse)

      const data = { name: 'Updated' }
      const result = await put('/api/test/1', data)

      expect(service.put).toHaveBeenCalledWith('/api/test/1', data)
      expect(result.success).toBe(true)
    })

    it('应该处理数字类型的数据', async () => {
      const mockResponse = {
        status: 200,
        data: { code: 200 },
      }
      vi.mocked(service.put).mockResolvedValue(mockResponse)

      await put('/api/counter', 42)

      expect(service.put).toHaveBeenCalledWith('/api/counter', 42)
    })

    it('应该处理字符串类型的数据', async () => {
      const mockResponse = {
        status: 200,
        data: { code: 200 },
      }
      vi.mocked(service.put).mockResolvedValue(mockResponse)

      await put('/api/name', 'test')

      expect(service.put).toHaveBeenCalledWith('/api/name', 'test')
    })
  })

  describe('patch', () => {
    it('应该发送 PATCH 请求并返回成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          message: 'Patched',
        },
      }
      vi.mocked(service.patch).mockResolvedValue(mockResponse)

      const data = { status: 'active' }
      const result = await patch('/api/test/1', data)

      expect(service.patch).toHaveBeenCalledWith('/api/test/1', data)
      expect(result.success).toBe(true)
    })

    it('应该处理数组类型的数据', async () => {
      const mockResponse = {
        status: 200,
        data: { code: 200 },
      }
      vi.mocked(service.patch).mockResolvedValue(mockResponse)

      const data = [{ id: 1, status: true }]
      await patch('/api/batch', data)

      expect(service.patch).toHaveBeenCalledWith('/api/batch', data)
    })
  })

  describe('Delete', () => {
    it('应该发送 DELETE 请求并返回成功响应', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          message: 'Deleted',
        },
      }
      vi.mocked(service.delete).mockResolvedValue(mockResponse)

      const ids = ['1', '2', '3']
      const result = await Delete('/api/test', ids)

      expect(service.delete).toHaveBeenCalledWith('/api/test', { data: ids })
      expect(result.success).toBe(true)
    })

    it('应该处理删除失败的情况', async () => {
      const mockResponse = {
        status: 404,
        data: {
          code: 404,
          message: 'Not Found',
        },
      }
      vi.mocked(service.delete).mockResolvedValue(mockResponse)

      const result = await Delete('/api/test', ['999'])

      expect(result.success).toBe(false)
    })
  })

  describe('useCacheWithPagination', () => {
    it('应该在缓存不存在时获取新数据', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 200,
          data: { items: [{ id: 1 }], page: 1, total: 1 },
        },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      const result = await useCacheWithPagination('tags_list', 'page_1', '/api/tags', '1')

      expect(service.get).toHaveBeenCalled()
      expect(result).toEqual(mockResponse.data.data)
    })

    it('应该处理获取新数据失败的情况', async () => {
      const mockResponse = {
        status: 200,
        data: {
          code: 500,
          message: 'Error',
        },
      }
      vi.mocked(service.get).mockResolvedValue(mockResponse)

      const result = await useCacheWithPagination('tags_list', 'page_1', '/api/tags', '1')

      expect(result).toBe(false)
    })
  })
})
