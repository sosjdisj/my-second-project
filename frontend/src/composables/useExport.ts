/**
 * 导出功能组合式函数
 * @param columns - 表格列配置
 * @param getCurrentData - 获取当前页数据的函数
 * @param getAllData - 获取全部数据的函数
 */
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'

export interface ExportColumn {
  title: string
  dataIndex: string
  disabled?: boolean // 不允许导出的字段（如操作列）
}

export type ExportRange = 'current' | 'all'

export function useExport(
  columns: ExportColumn[],
  getCurrentData: () => any[],
  getAllData: () => Promise<any[]>
) {
  const exportLoading = ref(false)
  const modalVisible = ref(false)
  const exportRange = ref<ExportRange>('current')
  const checkedFields = ref<string[]>([])

  // 可导出的列（排除 disabled 的列，如操作列）
  const exportableColumns = computed(() =>
    columns.filter(col => !col.disabled)
  )

  // 默认全选
  const initCheckedFields = () => {
    checkedFields.value = exportableColumns.value.map(col => col.dataIndex)
  }

  // 打开弹窗
  const openExportModal = () => {
    initCheckedFields()
    exportRange.value = 'current'
    modalVisible.value = true
  }

  // 关闭弹窗
  const closeExportModal = () => {
    modalVisible.value = false
  }

  // 执行导出
  const doExport = async (fileName: string = '导出数据') => {
    if (checkedFields.value.length === 0) {
      ElMessage.warning('请至少选择一个导出字段')
      return
    }

    exportLoading.value = true

    try {
      // 取数据："当前页"同步拿，"全部"异步拉取（耗时，所以 loading 提前设置）
      const data = exportRange.value === 'current' ? getCurrentData() : await getAllData()

      if (!data || data.length === 0) {
        ElMessage.warning('暂无数据可导出')
        return
      }

      // 根据勾选字段构建表头和数据
      const selectedCols = exportableColumns.value.filter(
        col => checkedFields.value.includes(col.dataIndex)
      )
      const headers = selectedCols.map(col => col.title)
      const rows = data.map(row =>
        selectedCols.map(col => row[col.dataIndex] ?? '')
      )

      // 动态加载 xlsx，避免 287KB 体积进入主包，仅在真正导出时加载
      const XLSX = await import('xlsx')
      const worksheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1')
      XLSX.writeFile(workbook, `${fileName}.xlsx`)

      ElMessage.success('导出成功')
      closeExportModal()
    } catch {
      ElMessage.error('导出失败')
    } finally {
      exportLoading.value = false
    }
  }

  return {
    exportLoading,
    modalVisible,
    exportRange,
    checkedFields,
    exportableColumns,
    openExportModal,
    closeExportModal,
    doExport
  }
}
