import { describe, it, expect } from 'vitest'
import { deepEqual, buildArticleFormData } from '@/utils/objectUtils'

describe('objectUtils', () => {
  describe('deepEqual', () => {
    it('应该返回 true 当两个基本类型值相等时', () => {
      expect(deepEqual(1, 1)).toBe(true)
      expect(deepEqual('test', 'test')).toBe(true)
      expect(deepEqual(true, true)).toBe(true)
    })

    it('应该返回 false 当两个基本类型值不相等时', () => {
      expect(deepEqual(1, 2)).toBe(false)
      expect(deepEqual('test', 'other')).toBe(false)
      expect(deepEqual(true, false)).toBe(false)
    })

    it('应该返回 true 当两个对象完全相同时', () => {
      const obj = { a: 1, b: 'test' }
      expect(deepEqual(obj, obj)).toBe(true)
    })

    it('应该返回 true 当两个对象内容相同时', () => {
      expect(deepEqual({ a: 1, b: 2 }, { a: 1, b: 2 })).toBe(true)
    })

    it('应该返回 false 当两个对象内容不同时', () => {
      expect(deepEqual({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false)
    })

    it('应该返回 false 当对象键数量不同时', () => {
      expect(deepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    })

    it('应该返回 true 当两个 null 值比较时', () => {
      expect(deepEqual(null, null)).toBe(true)
    })

    it('应该返回 false 当一个为 null 另一个不为 null 时', () => {
      expect(deepEqual(null, { a: 1 })).toBe(false)
      expect(deepEqual({ a: 1 }, null)).toBe(false)
    })

    it('应该返回 true 当两个嵌套对象相同时', () => {
      const obj1 = { a: { b: { c: 1 } } }
      const obj2 = { a: { b: { c: 1 } } }
      expect(deepEqual(obj1, obj2)).toBe(true)
    })

    it('应该返回 false 当两个嵌套对象不同时', () => {
      const obj1 = { a: { b: { c: 1 } } }
      const obj2 = { a: { b: { c: 2 } } }
      expect(deepEqual(obj1, obj2)).toBe(false)
    })

    it('应该返回 true 当两个数组相同时', () => {
      expect(deepEqual([1, 2, 3], [1, 2, 3])).toBe(true)
    })

    it('应该返回 false 当两个数组不同时', () => {
      expect(deepEqual([1, 2, 3], [1, 2, 4])).toBe(false)
    })

    it('应该正确处理 undefined 值', () => {
      expect(deepEqual(undefined, undefined)).toBe(true)
      expect(deepEqual({ a: undefined }, { a: undefined })).toBe(true)
    })
  })

  describe('buildArticleFormData', () => {
    it('应该正确构建 FormData', () => {
      const formData = new FormData()
      const record = {
        title: 'Test Article',
        content: 'Test Content',
      }
      const file = new File(['test'], 'test.jpg', { type: 'image/jpeg' })

      buildArticleFormData(formData, record, file)

      expect(formData.get('cover')).toBe(file)
      expect(formData.get('data')).toBe(JSON.stringify(record))
    })

    it('应该处理复杂的 record 对象', () => {
      const formData = new FormData()
      const record = {
        title: 'Test Article',
        content: 'Test Content',
        tags: ['tag1', 'tag2'],
        metadata: {
          author: 'Test Author',
          date: '2024-01-01',
        },
      }
      const file = new File(['test'], 'test.png', { type: 'image/png' })

      buildArticleFormData(formData, record, file)

      const dataStr = formData.get('data') as string
      const parsedData = JSON.parse(dataStr)
      expect(parsedData).toEqual(record)
    })
  })
})
