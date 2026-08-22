import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import type { BlackList } from '@/types/api'
import { CACHE_KEYS } from '@/constants/cacheKeys'
import { useUIStore } from '@/stores/ui'
import { useView } from "@/composables/useView"
import { useModal } from '@/composables/useModal'
import { useEditModal } from '@/composables/useEditModal'
import { formatListData, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useBlacklistManager() {
    const { hasPermission } = usePermission()
    const BLACKLIST_PATH = '/blacklist'
    const BLACKLIST_FILTER_PATH = '/blacklist/filter'
    const DATA_KEY = 'detail'
    const LIST_KEY = 'list'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: blacklist, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<BlackList>(CACHE_KEYS.BLACK_LIST, BLACKLIST_PATH)
    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch,
        handReset, refreshData, handSearch: handSearchBase, add, updateWithSelected, fetchEditData } =
        useListManagement<BlackList>(
            blacklist,
            LIST_KEY,
            BLACKLIST_PATH,
            {
                page,
                refreshDataFn: refreshDataFromFetching
            }
        )
    const { modalOpen, handleModalOpen, openModalAndLoadData } = useModal()
    const { editData, fetchAndSetEditData } = useEditModal()

    const formControls = [
        { label: '拉黑原因', placeholder: '输入拉黑原因', attr: 'reason', type: 'input' as const },
    ]

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '用户名', dataIndex: 'username', align: 'center' },
        { title: '拉黑原因', dataIndex: 'reason', align: 'center' },
        { title: '拉黑时间', dataIndex: 'createdAt', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '用户名', dataIndex: 'username' },
        { title: '拉黑原因', dataIndex: 'reason' },
        { title: '拉黑时间', dataIndex: 'createdAt' },
    ]

    const filters = ref<Record<string, any>>({
        username: null,
        reason: null,
    })

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看拉黑信息',
        getCurrentItem: () => {
            const selected = blacklist.value.find(item => item._id === state.selectedRowKeys[0])
            return selected ? { text: selected.reason, name: selected.username } : undefined
        }
    })

    const getCommentList = async () => {
        const pageBlacklistData = await fetchData()
        if (pageBlacklistData[LIST_KEY]) {
            blacklist.value = formatListData(
                pageBlacklistData[LIST_KEY],
                Number(page.value)
            )
        }
    }

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(BLACKLIST_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(result.data.data.list, 1)
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => blacklist.value, fetchAllData)

    const handSearch = async () => {
        // 过滤掉空值字段
        const filteredFilters = filterNullFields(filters.value)

        // 如果没有有效筛选条件，调用刷新数据方法
        if (Object.keys(filteredFilters).length === 0) {
            await refreshData()
            return
        }

        await handSearchBase(filteredFilters, searchData, BLACKLIST_FILTER_PATH, LIST_KEY)
    }

    const refreshBlacklist = () => {
        refreshData()
    }

    const handleAdd = async (formData: Record<string, any>) => {
        const createStatus = await add(formData, BLACKLIST_PATH)
        if (createStatus) {
            // 新增成功后刷新列表
            await refreshData()
            // 关闭弹窗
            handleModalOpen(false)
        }
    }

    const openEditModalAndLoadData = async (id?: string) => {
        await openModalAndLoadData(
            (idToLoad) => fetchAndSetEditData(fetchEditData, idToLoad, BLACKLIST_PATH, DATA_KEY),
            () => id ?? state.selectedRowKeys[0]
        )
    }

    const updateForm = async (formData: Record<string, any>, id?: string) => {
        const isSuccess = await updateWithSelected(formData, BLACKLIST_PATH, id)
        if (isSuccess) {
            // 修改成功才关闭弹窗
            handleModalOpen(false)
        }
    }

    return {
        filters,
        blacklist,
        toggle,
        hasSelected,
        hasPermission,
        tableLoading,
        state,
        open,
        text,
        name,
        title,
        columns,
        formControls,
        modalOpen,
        editData,
        start,
        handReset,
        handSearch,
        refreshBlacklist,
        handleView,
        handleOpen,
        onSelectChange,
        onDelete,
        handSwitch,
        getCommentList,
        handleModalOpen,
        handleAdd,
        openEditModalAndLoadData,
        updateForm,
        paginationInfo,
        // 导出相关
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