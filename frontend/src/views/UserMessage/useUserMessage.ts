import { CACHE_KEYS } from '@/constants/cacheKeys'
import { useDataFetching } from '@/composables/useDataFetching'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import type { DataType } from '@/types/api'
import { useListManagement } from '@/composables/useListManagement'
import { computed, ref } from 'vue';
import { useUIStore } from '@/stores/ui'
import { useView } from '@/composables/useView';
import { formatListData, filterNullFields } from '@/utils/dataHelpers'


import { usePermission } from '@/composables/usePermission'

export function useUserMessage() {
    const { hasPermission } = usePermission()
    const USER_COMMENTS_PATH = '/usermessage'
    const USER_COMMENTS_FILTER_PATH = '/usermessage/filter'
    const DATA_KEY = 'list'

    const columns = [
        {
            title: '编号',
            dataIndex: 'id',
            align: 'center'
        },
        {
            title: '留言用户',
            dataIndex: 'username',
            align: 'center'
        },
        {
            title: '留言内容',
            dataIndex: 'content',
            align: 'center'
        },
        {
            title: '留言时间',
            dataIndex: 'timestamp',
            align: 'center'
        },
        {
            title: '操作',
            dataIndex: 'operation',
            key: 'operation',
            align: 'center'
        },
    ]

    // 导出列配置（操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '留言用户', dataIndex: 'username' },
        { title: '留言内容', dataIndex: 'content' },
        { title: '留言时间', dataIndex: 'timestamp' },
    ]

    const filters = ref<Record<string, any>>({
        username: null
    })

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: userCommentsData, page, fetchData,
        searchData, refreshData: refreshDataFromFetching, paginationInfo
    } = useDataFetching<DataType>(CACHE_KEYS.USER_COMMENT_DATA, USER_COMMENTS_PATH)
    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handReset,
        refreshData, handSearch: handSearchBase } = useListManagement<DataType>(
            userCommentsData,
            DATA_KEY,
            USER_COMMENTS_PATH,
            {
                page,
                refreshDataFn: refreshDataFromFetching
            }
        )

    const loadAndUpdateUserCommentsData = async () => {
        const paginatedUserCommentsData = await fetchData()

        if (paginatedUserCommentsData?.[DATA_KEY]) {
            userCommentsData.value = formatListData(
                paginatedUserCommentsData[DATA_KEY],
                Number(page.value)
            )
        }
    }

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(USER_COMMENTS_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(result.data.data.list, 1)
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => userCommentsData.value, fetchAllData)

    const handSearch = async () => {
        // 过滤掉空值字段
        const filteredFilters = filterNullFields(filters.value)

        // 如果没有有效筛选条件，调用刷新数据方法
        if (Object.keys(filteredFilters).length === 0) {
            await refreshData()
            return
        }

        await handSearchBase(filteredFilters, searchData, USER_COMMENTS_FILTER_PATH, DATA_KEY)
    }

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看留言',
        getCurrentItem: () => {
            const selected = userCommentsData.value.find(item => item._id === state.selectedRowKeys[0])
            return selected ? { text: selected.content, name: selected.username } : undefined
        }
    })

    const refreshUserMessage = () => {
        refreshData()
    }

    return {
        userCommentsData,
        hasSelected,
        hasPermission,
        open,
        text,
        toggle,
        state,
        columns,
        filters,
        title,
        name,
        tableLoading,
        start,
        handleView,
        handleOpen,
        onSelectChange,
        onDelete,
        handSearch,
        handReset,
        refreshUserMessage,
        loadAndUpdateUserCommentsData,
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
