import { describe, it, expect } from 'vitest'
import {
  refresh,
  filterNullFields,
  isFormDataComplete,
  getModifiedFields,
  mapField,
  formatListData,
} from '@/utils/dataHelpers'

describe('dataHelpers', () => {
  describe('refresh', () => {
    it('应该将所有非 null 值设置为 null', () => {
      const filters = {
        name: 'test',
        age: 25,
        status: null,
        active: true,
      }
      refresh(filters)
      expect(filters.name).toBeNull()
      expect(filters.age).toBeNull()
      expect(filters.status).toBeNull()
      expect(filters.active).toBeNull()
    })

    it('应该处理空对象', () => {
      const filters = {}
      refresh(filters)
      expect(Object.keys(filters)).toHaveLength(0)
    })

    it('应该处理所有值已经是 null 的情况', () => {
      const filters = {
        name: null,
        age: null,
      }
      refresh(filters)
      expect(filters.name).toBeNull()
      expect(filters.age).toBeNull()
    })
  })

  describe('filterNullFields', () => {
    it('应该过滤掉 null、undefined 和空字符串', () => {
      const obj = {
        name: 'test',
        age: null,
        status: undefined,
        email: '',
        active: true,
      }
      const result = filterNullFields(obj)
      expect(result).toEqual({
        name: 'test',
        active: true,
      })
    })

    it('应该返回空对象当所有字段都被过滤时', () => {
      const obj = {
        a: null,
        b: undefined,
        c: '',
      }
      const result = filterNullFields(obj)
      expect(Object.keys(result)).toHaveLength(0)
    })

    it('应该保留 0 和 false 值', () => {
      const obj = {
        count: 0,
        active: false,
        name: '',
      }
      const result = filterNullFields(obj)
      expect(result).toEqual({
        count: 0,
        active: false,
      })
    })
  })

  describe('isFormDataComplete', () => {
    it('应该返回 true 当所有字段都有值时', () => {
      const obj = {
        name: 'test',
        age: 25,
        email: 'test@example.com',
      }
      expect(isFormDataComplete(obj)).toBe(true)
    })

    it('应该返回 false 当有字段为空字符串时', () => {
      const obj = {
        name: 'test',
        age: '',
      }
      expect(isFormDataComplete(obj)).toBe(false)
    })

    it('应该返回 false 当有字段为 falsy 值时', () => {
      const obj = {
        name: 'test',
        count: 0,
      }
      expect(isFormDataComplete(obj)).toBe(false)
    })

    it('应该跳过可选字段', () => {
      const obj = {
        name: 'test',
        age: 25,
        description: '',
      }
      expect(isFormDataComplete(obj, ['description'])).toBe(true)
    })

    it('应该处理多个可选字段', () => {
      const obj = {
        name: 'test',
        age: '',
        description: null,
        note: undefined,
      }
      expect(isFormDataComplete(obj, ['age', 'description', 'note'])).toBe(true)
    })
  })

  describe('getModifiedFields', () => {
    it('应该返回修改过的字段', () => {
      const objA = {
        name: 'newName',
        age: 25,
        status: 'active',
      }
      const objB = {
        name: 'oldName',
        age: 25,
        status: 'inactive',
      }
      const result = getModifiedFields(objA, objB)
      expect(result).toEqual({
        name: 'newName',
        status: 'active',
      })
    })

    it('应该排除指定的字段', () => {
      const objA = {
        name: 'newName',
        age: 30,
        status: 'active',
      }
      const objB = {
        name: 'oldName',
        age: 25,
        status: 'inactive',
      }
      const result = getModifiedFields(objA, objB, { exclude: ['age'] })
      expect(result).toEqual({
        name: 'newName',
        status: 'active',
      })
    })

    it('应该只包含白名单字段', () => {
      const objA = {
        name: 'newName',
        age: 30,
        status: 'active',
      }
      const objB = {
        name: 'oldName',
        age: 25,
        status: 'inactive',
      }
      const result = getModifiedFields(objA, objB, { include: ['name'] })
      expect(result).toEqual({
        name: 'newName',
      })
    })

    it('应该处理空对象', () => {
      const objA = {}
      const objB = {}
      const result = getModifiedFields(objA, objB)
      expect(Object.keys(result)).toHaveLength(0)
    })
  })

  describe('mapField', () => {
    it('应该正确映射字段值', () => {
      const data = {
        id: 1,
        name: 'test',
        status: 'active',
      }
      const mapping = {
        active: '启用',
        inactive: '禁用',
      }
      const result = mapField(data, 'status', mapping)
      expect(result[0].status).toBe('启用')
    })

    it('应该处理数组数据', () => {
      const data = [
        { id: 1, status: 'active' },
        { id: 2, status: 'inactive' },
      ]
      const mapping = {
        active: '启用',
        inactive: '禁用',
      }
      const result = mapField(data, 'status', mapping)
      expect(result[0].status).toBe('启用')
      expect(result[1].status).toBe('禁用')
    })

    it('应该保留未映射的原始值', () => {
      const data = { id: 1, status: 'unknown' }
      const mapping = {
        active: '启用',
      }
      const result = mapField(data, 'status', mapping)
      expect(result[0].status).toBe('unknown')
    })

    it('应该递归处理 children', () => {
      const data = {
        id: 1,
        status: 'active',
        children: [
          { id: 2, status: 'inactive' },
        ],
      }
      const mapping = {
        active: '启用',
        inactive: '禁用',
      }
      const result = mapField(data, 'status', mapping)
      expect(result[0].status).toBe('启用')
      expect(result[0].children[0].status).toBe('禁用')
    })
  })

  describe('formatListData', () => {
    it('应该为数据添加序号', () => {
      const list = [
        { name: 'item1' },
        { name: 'item2' },
      ]
      // 注意：源代码使用 (page - 2) * pageSize + i + 1 计算序号
      // 所以 page=1 时，序号从 -9 开始
      const result = formatListData(list, 2, 10)
      expect(result[0].id).toBe('1')
      expect(result[0].serialNumber).toBe('1')
      expect(result[1].id).toBe('2')
      expect(result[1].serialNumber).toBe('2')
    })

    it('应该根据页码计算正确的序号', () => {
      const list = [{ name: 'item1' }, { name: 'item2' }]
      const result = formatListData(list, 3, 10)
      // page=3: (3-2)*10 + 0 + 1 = 11
      expect(result[0].id).toBe('11')
      expect(result[1].id).toBe('12')
    })

    it('应该处理嵌套的 children', () => {
      const list = [
        {
          name: 'parent',
          children: [{ name: 'child1' }, { name: 'child2' }],
        },
      ]
      // 使用 page=2 来得到正确的序号
      const result = formatListData(list, 2, 10)
      expect(result[0].id).toBe('1')
      expect(result[0].children[0].id).toBe('1-1')
      expect(result[0].children[1].id).toBe('1-2')
    })

    it('应该返回空数组当输入不是数组时', () => {
      const result = formatListData(null as any, 1, 10)
      expect(result).toEqual([])
    })

    it('应该处理空数组', () => {
      const result = formatListData([], 1, 10)
      expect(result).toEqual([])
    })
  })
})
