import { CACHE_KEYS, statusMap, statusTextToValue } from '@/constants/cacheKeys'
import { useDataFetching } from '@/composables/useDataFetching'
import { useListManagement } from '@/composables/useListManagement'
import { useExport, type ExportColumn } from '@/composables/useExport'
import { get } from '@/services/apiUtils'
import { useUIStore } from '@/stores/ui'
import type { Article } from '@/types/api'
import type { SelectProps } from 'ant-design-vue'
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

import { usePermission } from '@/composables/usePermission'

export function useArticleList() {
    const { hasPermission } = usePermission()
    const router = useRouter()
    const uiStore = useUIStore()
    const toggle = computed(() => uiStore.toggle)
    const ARTICLES_PATH = '/article'
    const ARTICLES_BATCH = '/article/batch'
    const ARTICLES_FILTER_PATH = '/article/filter'
    const DATA_KEY = 'list'

    const { data: articleData, page, fetchData, searchData,
        refreshData: refreshDataFromFetching, paginationInfo } = useDataFetching<Article>(CACHE_KEYS.FRONTEND_ARTICLE_DATA, ARTICLES_PATH)

    // 包装 reverseTransform，确保返回对象而不是数组（用于搜索 filters）
    const reverseTransformWithObjectSupport = (data: any) => {
        const result = mapField(data, 'status', statusTextToValue)
        // 如果原始数据是对象（不是数组），返回第一个元素
        return Array.isArray(data) ? result : result[0]
    }

    const { state, hasSelected, tableLoading, start, onSelectChange, onDelete,
        handleChange, handReset, refreshData, handSearch: handSearchBase
    } = useListManagement<Article>(
        articleData,
        DATA_KEY,
        ARTICLES_PATH,
        {
            page,
            transform: (data) => mapField(data, 'status', statusMap),
            reverseTransform: reverseTransformWithObjectSupport,
            refreshDataFn: refreshDataFromFetching
        }
    )

    const filters = ref<Record<string, any>>({
        title: null,
        category: null,
        tag: null,
        content: null,
        status: null,
    })

    const options1 = ref<SelectProps['options']>([
        { value: '二次元脑洞', label: '二次元脑洞' },
        { value: '暖途拾光', label: '暖途拾光' },
        { value: '半生浅悟', label: '半生浅悟' },
        { value: '其他', label: '其他' },
    ])

    const options2 = ref<SelectProps['options']>([
        { value: '二次元', label: '二次元' },
        { value: '治愈', label: '治愈' },
        { value: '感悟', label: '感悟' },
        { value: '其他', label: '其他' },
    ])

    const options3 = ref<SelectProps['options']>([
        { value: '已发布', label: '已发布' },
        { value: '草稿', label: '草稿' },
        { value: '回收站', label: '回收站' },
    ])

    const columns = [
        { title: '编号', dataIndex: 'id', align: 'center' },
        { title: '封面', dataIndex: 'cover', align: 'center' },
        { title: '标题', dataIndex: 'title', align: 'center' },
        { title: '分类', dataIndex: 'category', key: 'category', align: 'center' },
        { title: '标签', dataIndex: 'tag', align: 'center' },
        { title: '状态', dataIndex: 'status', align: 'center' },
        { title: '访问量', dataIndex: 'pageViews', align: 'center' },
        { title: '作者', dataIndex: 'author', align: 'center' },
        { title: '发布时间', dataIndex: 'published', align: 'center' },
        { title: '操作', dataIndex: 'operation', key: 'operation', align: 'center' },
    ]

    // 导出列配置（封面和操作列不适合导出）
    const exportColumns: ExportColumn[] = [
        { title: '编号', dataIndex: 'id' },
        { title: '标题', dataIndex: 'title' },
        { title: '分类', dataIndex: 'category' },
        { title: '标签', dataIndex: 'tag' },
        { title: '状态', dataIndex: 'status' },
        { title: '访问量', dataIndex: 'pageViews' },
        { title: '作者', dataIndex: 'author' },
        { title: '发布时间', dataIndex: 'published' },
    ]

    // 获取全部数据（用于"导出全部"）
    const fetchAllData = async () => {
        const result = await get(ARTICLES_PATH, { page: 1, size: 9999 })
        if (result.success && result.data?.data?.list) {
            return formatListData(
                mapField(result.data.data.list, 'status', statusMap), 1
            )
        }
        return []
    }

    const {
        exportLoading, modalVisible, exportRange, checkedFields,
        exportableColumns, openExportModal, closeExportModal, doExport
    } = useExport(exportColumns, () => articleData.value, fetchAllData)

    const loadAndUpdateArticleData = async () => {
        const paginatedArticleData = await fetchData()
        if (paginatedArticleData[DATA_KEY]) {
            articleData.value = formatListData(
                mapField(paginatedArticleData[DATA_KEY], 'status', statusMap),
                Number(page.value)
            )
        }
    }

    const handSearch = async () => {
        // 过滤掉空值字段
        const filteredFilters = filterNullFields(filters.value)

        // 如果没有有效筛选条件，调用刷新数据方法
        if (Object.keys(filteredFilters).length === 0) {
            await refreshData()
            return
        }

        await handSearchBase(filteredFilters, searchData, ARTICLES_FILTER_PATH, DATA_KEY)
    }

    const handleEditJump = (id: string | undefined) => {
        if (id) {
            router.push({ path: '/publish', query: { id } })
        }
    }

    const handlePageChange = (newPage: number, newPageSize: number) => {
        page.value = newPage.toString()
        loadAndUpdateArticleData()
    }

    const handShowmodal = (img: string) => {
        uiStore.clickedImage = img
        uiStore.isOverlayModel = true
    }

    return {
        articleData,
        state,
        hasSelected,
        hasPermission,
        tableLoading,
        toggle,
        router,
        filters,
        options1,
        options2,
        options3,
        columns,
        ARTICLES_BATCH,
        start,
        onSelectChange,
        onDelete,
        handleChange,
        handSearch,
        handReset,
        refreshData,
        loadAndUpdateArticleData,
        handShowmodal,
        handleEditJump,
        handlePageChange,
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
