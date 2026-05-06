import { describe, it, expect, vi, beforeEach } from 'vitest'
import { ref } from 'vue'
import { useListManagement } from '@/composables/useListManagement'
import { createTestPinia } from '@/__tests__/utils/test-utils'

// 模拟依赖
vi.mock('@/services/apiActions', () => ({
  deleteSelectedAll: vi.fn(),
  remove: vi.fn(),
}))

vi.mock('@/services/apiUtils', () => ({
  post: vi.fn(),
  patch: vi.fn(),
  get: vi.fn(),
}))

vi.mock('element-plus', () => ({
  ElMessage: {
    success: vi.fn(),
  },
}))

import { deleteSelectedAll, remove } from '@/services/apiActions'
import { post, patch, get } from '@/services/apiUtils'
import { ElMessage } from 'element-plus'

describe('useListManagement', () => {
  const createDefaultOptions = () => ({
    page: ref('1'),
    transform: (data: any) => data,
    reverseTransform: (data: any) => data,
    refreshDataFn: vi.fn().mockResolvedValue({
      list: [{ id: '1', name: 'Test' }],
      page: 1,
      size: 10,
      total: 1,
    }),
  })

  beforeEach(() => {
    createTestPinia()
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应该使用默认值初始化', () => {
    const data = ref([])
    const { state, hasSelected, tableLoading } = useListManagement(
      data,
      'list',
      '/api/test',
      createDefaultOptions()
    )

    expect(state.selectedRowKeys).toEqual([])
    expect(state.loading).toBe(false)
    expect(hasSelected.value).toBe(false)
    expect(tableLoading.value).toBe(true)
  })

  describe('onSelectChange', () => {
    it('应该更新选中的行', () => {
      const data = ref([])
      const { onSelectChange, state, hasSelected } = useListManagement(
        data,
        'list',
        '/api/test',
        createDefaultOptions()
      )

      onSelectChange(['1', '2'])

      expect(state.selectedRowKeys).toEqual(['1', '2'])
      expect(hasSelected.value).toBe(true)
    })
  })

  describe('onDelete', () => {
    it('应该删除单个项并刷新数据', async () => {
      vi.mocked(remove).mockResolvedValue('删除成功')

      const data = ref([])
      const options = createDefaultOptions()
      const { onDelete, state } = useListManagement(data, 'list', '/api/test', options)

      await onDelete('1')

      expect(remove).toHaveBeenCalledWith('/api/test', '1')
      expect(options.refreshDataFn).toHaveBeenCalled()
      expect(ElMessage.success).toHaveBeenCalledWith('删除成功')
      expect(state.loading).toBe(false)
    })

    it('应该处理删除失败的情况', async () => {
      vi.mocked(remove).mockResolvedValue(undefined)

      const data = ref([])
      const options = createDefaultOptions()
      const { onDelete, state } = useListManagement(data, 'list', '/api/test', options)

      await onDelete('1')

      expect(remove).toHaveBeenCalled()
      expect(options.refreshDataFn).not.toHaveBeenCalled()
      expect(state.loading).toBe(false)
    })
  })

  describe('start (批量删除)', () => {
    it('应该批量删除选中的项', async () => {
      vi.mocked(deleteSelectedAll).mockResolvedValue('批量删除成功')

      const data = ref([])
      const options = createDefaultOptions()
      const { start, onSelectChange, state } = useListManagement(
        data,
        'list',
        '/api/test',
        options
      )

      onSelectChange(['1', '2', '3'])
      await start()

      expect(deleteSelectedAll).toHaveBeenCalledWith('/api/test', ['1', '2', '3'])
      expect(options.refreshDataFn).toHaveBeenCalled()
      expect(ElMessage.success).toHaveBeenCalledWith('批量删除成功')
      expect(state.selectedRowKeys).toEqual([])
    })
  })

  describe('handReset', () => {
    it('应该重置筛选条件', () => {
      const data = ref([])
      const { handReset, state } = useListManagement(
        data,
        'list',
        '/api/test',
        createDefaultOptions()
      )

      const filters = { name: 'test', status: 'active' }
      handReset(filters)

      vi.advanceTimersByTime(500)

      expect(filters.name).toBeNull()
      expect(filters.status).toBeNull()
    })
  })

  describe('add', () => {
    it('应该添加新数据', async () => {
      vi.mocked(post).mockResolvedValue({
        success: true,
        data: null,
        message: '添加成功',
      })

      const data = ref([])
      const { add } = useListManagement(data, 'list', '/api/test', createDefaultOptions())

      const formData = { name: 'New Item' }
      const result = await add(formData, '/api/test')

      expect(post).toHaveBeenCalledWith(formData, '/api/test')
      expect(ElMessage.success).toHaveBeenCalledWith('新增成功')
      expect(result).toBe(true)
    })

    it('应该在添加成功后清空表单', async () => {
      vi.mocked(post).mockResolvedValue({
        success: true,
        data: null,
        message: '添加成功',
      })

      const data = ref([])
      const { add } = useListManagement(data, 'list', '/api/test', createDefaultOptions())

      const formData = { name: 'New Item', description: 'Test' }
      await add(formData, '/api/test')

      expect(formData.name).toBe('')
      expect(formData.description).toBe('')
    })

    it('应该处理添加失败的情况', async () => {
      vi.mocked(post).mockResolvedValue({
        success: false,
        data: null,
        message: '添加失败',
      })

      const data = ref([])
      const { add } = useListManagement(data, 'list', '/api/test', createDefaultOptions())

      const formData = { name: 'New Item' }
      const result = await add(formData, '/api/test')

      expect(result).toBe(false)
    })
  })

  describe('fetchEditData', () => {
    it('应该获取编辑数据', async () => {
      const mockData = { id: '1', name: 'Test' }
      vi.mocked(get).mockResolvedValue({
        success: true,
        data: { data: mockData },
      })

      const data = ref([])
      const { fetchEditData } = useListManagement(
        data,
        'list',
        '/api/test',
        createDefaultOptions()
      )

      const result = await fetchEditData('1', '/api/test')

      expect(get).toHaveBeenCalledWith('/api/test/1')
      expect(result).toEqual(mockData)
    })
  })

  describe('update', () => {
    it('应该更新数据', async () => {
      vi.mocked(patch).mockResolvedValue({
        success: true,
        data: null,
        message: '更新成功',
      })

      const data = ref([])
      const { update } = useListManagement(data, 'list', '/api/test', createDefaultOptions())

      const formData = { name: 'Updated' }
      const result = await update(formData, '1', '/api/test')

      expect(patch).toHaveBeenCalledWith('/api/test/1', formData)
      expect(ElMessage.success).toHaveBeenCalledWith('修改成功')
      expect(result).toBe(true)
    })
  })

  describe('updateWithSelected', () => {
    it('应该使用选中的行 ID 更新', async () => {
      vi.mocked(patch).mockResolvedValue({
        success: true,
        data: null,
        message: '更新成功',
      })

      const data = ref([])
      const options = createDefaultOptions()
      const { updateWithSelected, onSelectChange } = useListManagement(
        data,
        'list',
        '/api/test',
        options
      )

      onSelectChange(['1'])
      const formData = { name: 'Updated' }
      const result = await updateWithSelected(formData, '/api/test')

      expect(patch).toHaveBeenCalledWith('/api/test/1', formData)
      expect(options.refreshDataFn).toHaveBeenCalled()
      expect(result).toBe(true)
    })

    it('应该使用传入的 ID 更新', async () => {
      vi.mocked(patch).mockResolvedValue({
        success: true,
        data: null,
        message: '更新成功',
      })

      const data = ref([])
      const options = createDefaultOptions()
      const { updateWithSelected } = useListManagement(data, 'list', '/api/test', options)

      const formData = { name: 'Updated' }
      const result = await updateWithSelected(formData, '/api/test', '2')

      expect(patch).toHaveBeenCalledWith('/api/test/2', formData)
      expect(result).toBe(true)
    })

    it('当没有 ID 时应该返回 false', async () => {
      const data = ref([])
      const { updateWithSelected } = useListManagement(
        data,
        'list',
        '/api/test',
        createDefaultOptions()
      )

      const formData = { name: 'Updated' }
      const result = await updateWithSelected(formData, '/api/test')

      expect(result).toBe(false)
    })
  })
})
