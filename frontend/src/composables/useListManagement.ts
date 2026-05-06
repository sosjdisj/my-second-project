/**
 * 列表管理组合式函数
 * @template T - 列表项类型，必须包含key属性
 * @param data - 外部传入的数据引用（从useDataFetching获取）
 * @param path - 外部传入的请求路径
 * @param refreshDataFn - 刷新数据的函数（从useDataFetching获取）
 * @returns 列表管理相关的状态和方法
 */
import { ref, reactive, computed, type Ref } from 'vue'
import { deleteSelectedAll, remove } from '@/services/apiActions'
import { post, patch, get } from '@/services/apiUtils'
import { refresh, formatListData, filterNullFields } from '@/utils/dataHelpers'
import { ElMessage } from 'element-plus'

export function useListManagement<T>(
  data: Ref<T[]>,
  dataKey: string,
  path: string,
  options: {
    page: Ref<string, string>,
    transform?: (rawData: any) => any,
    reverseTransform?: (rawData: any) => any
    refreshDataFn?: () => Promise<any>
  }
) {
  // 当前路由

  // 状态管理
  const state = reactive({
    selectedRowKeys: [] as string[], // 选中的行ID
    loading: false // 加载状态
  })

  // 是否有选中项
  const hasSelected = computed(() => state.selectedRowKeys.length > 0)
  // 表格加载状态（用于判断是否只选中了一项）
  const tableLoading = computed(() => state.selectedRowKeys.length !== 1)

  // 定时器ID
  let time: number
  let time2: number

  const updateMap = ref(new Map<number, boolean>());
  const statusUpdateMap = ref(new Map<string, string>());

  /**
   * 批量删除选中项
   */
  const start = async () => {
    state.loading = true
    try {
      const newData = await deleteSelectedAll(path, state.selectedRowKeys)

      if (!newData) return;

      refreshData()
      ElMessage.success(newData)

    } finally {
      state.loading = false
      state.selectedRowKeys = []
    }
  }

  /**
   * 选择变化回调
   * @param selectedRowKeys - 选中的行ID数组
   */
  const onSelectChange = (selectedRowKeys: string[]) => {
    state.selectedRowKeys = selectedRowKeys
  }

  /**
   * 删除单个项
   * @param id - 要删除的项的ID
   */
  const onDelete = async (id: string) => {
    state.loading = true
    try {
      const newData = await remove(path, id)

      if (!newData) return;

      refreshData()
      ElMessage.success(newData)

    } finally {
      state.loading = false
    }
  }

  /**
   * 处理 Switch 开关状态变化（如：是否置顶、是否启用等布尔值状态）
   * @param id - 记录的唯一标识
   * @param value - 变化后的布尔值（true/false）
   */
  const handSwitch = (id: number, value: boolean) => {
    updateMap.value.set(id, value)

    if (time) clearTimeout(time)

    time = setTimeout(async () => {
      const payload = Array.from(updateMap.value, ([id, status]) => ({ id, status }))

      if (!options.reverseTransform) return;

      const mappedPayload = options.reverseTransform(payload)

      const result = await patch(path, mappedPayload)

      if (result.success) {
        ElMessage.success(result.message || '操作成功')
      }
      payload.forEach(item => updateMap.value.delete(item.id))
    }, 500)
  }

  /**
   * 处理 Select 下拉框状态变化（如：状态选择、类型选择等字符串值）
   * @param id - 记录的唯一标识
   * @param value - 变化后的状态值（字符串，如：'active'、'inactive'）
   */
  const handleChange = (id: string, value: string, path: string) => {

    statusUpdateMap.value.set(id, value)

    if (time2) clearTimeout(time2)

    // 防抖处理，500毫秒后提交更新
    time2 = setTimeout(async () => {
      const payload = Array.from(statusUpdateMap.value, ([id, status]) => ({ id, status }))

      if (!options.reverseTransform) return;

      const mappedPayload = options.reverseTransform(payload)

      const result = await patch(path, mappedPayload)

      if (result.success) {
        ElMessage.success(result.message || '操作成功')
      }

      payload.forEach(item => statusUpdateMap.value.delete(item.id))
    }, 500)
  }

  /**
   * 重置筛选条件
   * @param filters - 筛选条件对象
   */
  const handReset = (filters: Record<string, any>) => {
    state.loading = true
    setTimeout(() => {
      refresh(filters)
      state.loading = false
    }, 500)
  }

  /**
   * 刷新数据
   */
  const refreshData = async () => {
    state.loading = true
    try {
      const { refreshDataFn, transform, page } = options
      if (refreshDataFn) {
        const result = await refreshDataFn()

        if (result) {
          // 如果有 transform 函数，先转换数据，再格式化
          const processedData = transform
            ? transform(result[dataKey])
            : result[dataKey]
          data.value = formatListData(processedData, Number(page.value))
        }
      }
    } finally {
      state.loading = false
    }
  }

  /**
   * 搜索功能
   * @param filters - 筛选条件
   * @param searchData - 从useDataFetching获取的搜索函数
   * @param apiPath - API路径
   * @param dataKey - 返回数据中的键名
   */
  const handSearch = async (
    filters: Record<string, any>,
    searchData: (filters: Record<string, any>, path: string) => Promise<any>,
    apiPath: string,
    dataKey: string
  ) => {
    state.loading = true
    try {
      // 过滤掉 null 和 undefined 的字段
      const filteredFilters = filterNullFields(filters);

      const processedData = options.reverseTransform
        ? options.reverseTransform(filteredFilters)
        : filteredFilters;

      const searchResult = await searchData(processedData, apiPath)
      if (searchResult && searchResult[dataKey]) {
        const resultData = searchResult[dataKey]
        // 如果有 transform 函数，对搜索结果进行映射转换
        const transformedData = options.transform
          ? options.transform(resultData)
          : resultData
        // 使用 formatListData 格式化数据，生成序号 id
        data.value = formatListData(transformedData, Number(options.page.value))
      }
    } finally {
      state.loading = false
    }
  }

  const add = async (formData: Record<string, any>, path: string) => {
    const processedData = options.reverseTransform
      ? options.reverseTransform(formData)
      : formData;
    const result = await post(processedData, path)

    if (result.success) {
      ElMessage.success('新增成功')
      Object.keys(formData).forEach(item => formData[item] = '')
      return true
    }
    return false
  }

  const fetchEditData = async (id: string, path: string) => {
    const result = await get(`${path}/${id}`)

    if (result.success) {
      return result.data.data
    }
  }

  const update = async (formData: Record<string, any>, id: string, path: string) => {
    const reslut = await patch(`${path}/${id}`, formData)

    if (reslut.success) {
      ElMessage.success('修改成功')
      return true
    }
    return false
  }

  /**
   * 通用更新表单方法
   * - 优先使用传入的 id
   * - 如果未传入 id，则使用当前选中行的 id
   * - 更新成功后自动刷新列表
   */
  const updateWithSelected = async (
    formData: Record<string, any>,
    path: string,
    id?: string
  ): Promise<boolean> => {
    const targetId = id ?? state.selectedRowKeys[0]

    if (!targetId) return false

    const isUpdateSuccess = await update(formData, targetId, path)

    if (isUpdateSuccess) {
      await refreshData()
      return true
    }
    return false
  }

  return {
    data, // 列表数据（外部传入）
    state, // 状态管理对象
    hasSelected, // 是否有选中项
    tableLoading, // 表格加载状态
    start, // 批量删除
    onSelectChange, // 选择变化回调
    onDelete, // 删除单个项
    handSwitch, // 处理开关状态变化
    handleChange, // 处理状态变化
    handReset, // 重置筛选条件
    refreshData, // 刷新数据
    handSearch, // 搜索功能
    add, //新增
    update, //修改,
    fetchEditData, //数据回显
    updateWithSelected // 通用更新表单（支持传入 id 或使用选中行）
  }
}
