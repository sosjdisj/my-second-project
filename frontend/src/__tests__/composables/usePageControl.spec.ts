import { describe, it, expect } from 'vitest'
import { usePageControl } from '@/composables/usePageControl'

describe('usePageControl', () => {
  it('应该使用默认值初始化', () => {
    const { page, isSearchMode } = usePageControl()
    expect(page.value).toBe('1')
    expect(isSearchMode.value).toBe(false)
  })

  it('应该使用自定义初始页码', () => {
    const { page } = usePageControl('5')
    expect(page.value).toBe('5')
  })

  describe('nextPage', () => {
    it('应该将页码增加1', () => {
      const { page, nextPage } = usePageControl()
      nextPage()
      expect(page.value).toBe('2')
    })

    it('应该正确处理多次调用', () => {
      const { page, nextPage } = usePageControl()
      nextPage()
      nextPage()
      nextPage()
      expect(page.value).toBe('4')
    })

    it('应该正确处理从自定义页码开始', () => {
      const { page, nextPage } = usePageControl('10')
      nextPage()
      expect(page.value).toBe('11')
    })
  })

  describe('resetSearch', () => {
    it('应该重置页码为1', () => {
      const { page, nextPage, resetSearch } = usePageControl()
      nextPage()
      nextPage()
      resetSearch()
      expect(page.value).toBe('1')
    })

    it('应该重置搜索模式为false', () => {
      const { isSearchMode, resetSearch } = usePageControl()
      isSearchMode.value = true
      resetSearch()
      expect(isSearchMode.value).toBe(false)
    })

    it('应该同时重置页码和搜索模式', () => {
      const { page, isSearchMode, nextPage, resetSearch } = usePageControl()
      nextPage()
      nextPage()
      isSearchMode.value = true

      resetSearch()

      expect(page.value).toBe('1')
      expect(isSearchMode.value).toBe(false)
    })
  })

  describe('isSearchMode', () => {
    it('应该能够设置搜索模式', () => {
      const { isSearchMode } = usePageControl()
      isSearchMode.value = true
      expect(isSearchMode.value).toBe(true)
    })

    it('应该在 resetSearch 后重置为 false', () => {
      const { isSearchMode, resetSearch } = usePageControl()
      isSearchMode.value = true
      resetSearch()
      expect(isSearchMode.value).toBe(false)
    })
  })

  describe('响应式', () => {
    it('page 应该是响应式的', () => {
      const { page, nextPage } = usePageControl()
      const initialValue = page.value
      nextPage()
      expect(page.value).not.toBe(initialValue)
    })

    it('isSearchMode 应该是响应式的', () => {
      const { isSearchMode } = usePageControl()
      expect(isSearchMode.value).toBe(false)
      isSearchMode.value = true
      expect(isSearchMode.value).toBe(true)
    })
  })
})
