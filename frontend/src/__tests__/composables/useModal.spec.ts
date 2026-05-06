import { describe, it, expect, vi } from 'vitest'
import { useModal } from '@/composables/useModal'
import { nextTick } from '@/__tests__/utils/test-utils'

describe('useModal', () => {
  it('应该使用默认值初始化', () => {
    const { modalOpen } = useModal()
    expect(modalOpen.value).toBe(false)
  })

  describe('handleModalOpen', () => {
    it('应该能够打开模态框', () => {
      const { modalOpen, handleModalOpen } = useModal()
      handleModalOpen(true)
      expect(modalOpen.value).toBe(true)
    })

    it('应该能够关闭模态框', () => {
      const { modalOpen, handleModalOpen } = useModal()
      handleModalOpen(true)
      handleModalOpen(false)
      expect(modalOpen.value).toBe(false)
    })

    it('应该能够多次切换状态', () => {
      const { modalOpen, handleModalOpen } = useModal()
      handleModalOpen(true)
      expect(modalOpen.value).toBe(true)
      handleModalOpen(false)
      expect(modalOpen.value).toBe(false)
      handleModalOpen(true)
      expect(modalOpen.value).toBe(true)
    })
  })

  describe('openModalAndLoadData', () => {
    it('应该打开模态框', async () => {
      const { modalOpen, openModalAndLoadData } = useModal()
      const loadData = vi.fn().mockResolvedValue(undefined)
      const getId = vi.fn().mockReturnValue(undefined)

      await openModalAndLoadData(loadData, getId)

      expect(modalOpen.value).toBe(true)
    })

    it('当提供 id 时应该调用 loadData', async () => {
      const { openModalAndLoadData } = useModal()
      const loadData = vi.fn().mockResolvedValue(undefined)
      const getId = vi.fn().mockReturnValue('123')

      await openModalAndLoadData(loadData, getId)

      expect(loadData).toHaveBeenCalledWith('123')
    })

    it('当没有 id 时不应该调用 loadData', async () => {
      const { openModalAndLoadData } = useModal()
      const loadData = vi.fn().mockResolvedValue(undefined)
      const getId = vi.fn().mockReturnValue(undefined)

      await openModalAndLoadData(loadData, getId)

      expect(loadData).not.toHaveBeenCalled()
    })

    it('应该处理 loadData 返回的 Promise', async () => {
      const { modalOpen, openModalAndLoadData } = useModal()
      const mockData = { name: 'Test' }
      const loadData = vi.fn().mockResolvedValue(mockData)
      const getId = vi.fn().mockReturnValue('123')

      await openModalAndLoadData(loadData, getId)

      expect(modalOpen.value).toBe(true)
      expect(loadData).toHaveBeenCalledWith('123')
    })

    it('应该处理 loadData 中的错误', async () => {
      const { modalOpen, openModalAndLoadData } = useModal()
      const error = new Error('Load failed')
      const loadData = vi.fn().mockRejectedValue(error)
      const getId = vi.fn().mockReturnValue('123')

      // 即使 loadData 失败，模态框也应该打开
      await expect(openModalAndLoadData(loadData, getId)).rejects.toThrow('Load failed')
      expect(modalOpen.value).toBe(true)
    })
  })

  describe('响应式', () => {
    it('modalOpen 应该是响应式的', () => {
      const { modalOpen, handleModalOpen } = useModal()
      expect(modalOpen.value).toBe(false)
      handleModalOpen(true)
      expect(modalOpen.value).toBe(true)
    })
  })
})
