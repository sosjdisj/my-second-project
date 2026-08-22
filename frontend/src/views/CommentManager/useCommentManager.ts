import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get, post } from '@/services/apiUtils'
import type { CommentList } from '@/types/api'
import { CACHE_KEYS, auditStatusMap } from '@/constants/cacheKeys'
import { getAuditStatusColor } from '@/utils/statusHelpers'
import { useUIStore } from '@/stores/ui'
import { useView } from "@/composables/useView"
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'
import { ElMessage } from 'element-plus'

import { usePermission } from '@/composables/usePermission'

export function useCommentManager() {
    const { hasPermission } = usePermission()
    const COMMENT_PATH = '/comments'
    const COMMENT_FILTER_PATH = '/comments/filter'
    const COMMENT_REVIEW_PATH = '/comments/review'
    const LIST_KEY = 'list'

    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)

    const { data: commentList, page, fetchData, searchData, refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<CommentList>(CACHE_KEYS.COMMENT_LIST, COMMENT_PATH)
    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete, handSwitch,
        handReset, refreshData, handSearch: handSearchBase } =
        useListManagement<CommentList>(
            commentList,
            LIST_KEY,
            COMMENT_PATH,
            {
                page,
                transform: (data) => mapField(data, 'reviewStatus', auditStatusMap),
                refreshDataFn: refreshDataFromFetching
            }
        )

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '用户名', dataIndex: 'username', align: 'center' },
        { title: '文章标题', dataIndex: 'title', align: 'center' },
        { title: '用户头像', dataIndex: 'avatar', align: 'center' },
        { title: '评论内容', dataIndex: 'content', align: 'center' },
        { title: '审核状态', dataIndex: 'reviewStatus', align: 'center' },
        { title: '评论时间', dataIndex: 'createTime', align: 'center' },
        { title: '操作', dataIndex: 'operation', align: 'center' },
    ]

    // 导出列配置（用户头像和操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '用户名', dataIndex: 'username' },
        { title: '文章标题', dataIndex: 'title' },
        { title: '评论内容', dataIndex: 'content' },
        { title: '审核状态', dataIndex: 'reviewStatus' },
        { title: '评论时间', dataIndex: 'createTime' },
    ]
    const filters = ref<Record<string, any>>({
        username: null,
        content: null,
        title: null
    })

    const {
        open,
        name,
        text,
        title,
        openView: handleView,
        setOpen: handleOpen
    } = useView({
        defaultTitle: '查看评论',
        getCurrentItem: () => {
            const selected = commentList.value.find(item => item._id === state.selectedRowKeys[0])
            return selected ? { text: selected.content, name: selected.username } : undefined
        }
    })

    const getCommentList = async () => {
        const pageCommentListData = await fetchData()
        if (pageCommentListData[LIST_KEY]) {
            commentList.value = formatListData(
                mapField(pageCommentListData[LIST_KEY], 'reviewStatus', auditStatusMap),
                Number(page.value)
            )
        }
    }

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(COMMENT_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'reviewStatus', auditStatusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => commentList.value, fetchAllData)

    const handSearch = async () => {
        // 过滤掉空值字段
        const filteredFilters = filterNullFields(filters.value)

        // 如果没有有效筛选条件，调用刷新数据方法
        if (Object.keys(filteredFilters).length === 0) {
            await refreshData()
            return
        }

        await handSearchBase(filteredFilters, searchData, COMMENT_FILTER_PATH, LIST_KEY)
    }

    const refreshComment = () => {
        refreshData()
    }

    // 批量审核评论（后端 commentsReviewSchema 接收 [{id, status}] 数组）
    const reviewLoading = ref(false)
    const handleReview = async (status: 'APPROVED' | 'REJECTED') => {
        if (!hasSelected.value) return
        reviewLoading.value = true
        try {
            const reviews = state.selectedRowKeys.map(id => ({ id, status }))
            const result = await post(reviews, COMMENT_REVIEW_PATH)
            if (result.success) {
                ElMessage.success(result.message)
                state.selectedRowKeys = []
                await refreshData()
            }
        } finally {
            reviewLoading.value = false
        }
    }

    return {
        filters,
        commentList,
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
        getAuditStatusColor,
        start,
        handReset,
        handSearch,
        refreshComment,
        handleView,
        handleOpen,
        onSelectChange,
        onDelete,
        handSwitch,
        handleReview,
        reviewLoading,
        getCommentList,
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