import { ref, computed } from "vue"
import { useListManagement } from '@/composables/useListManagement'
import { useDataFetching } from '@/composables/useDataFetching'
import type { CommentList } from '@/types/api'
import { CACHE_KEYS, auditStatusMap } from '@/constants/cacheKeys'
import { useCounterStore } from '@/stores/counter'
import { useView } from "@/composables/useView"
import { formatListData, mapField, filterNullFields } from '@/utils/dataHelpers'

export function useCommentManager() {
    const COMMENT_PATH = '/comments'
    const COMMENT_FILTER_PATH = '/comments/filter'
    const LIST_KEY = 'list'

    const store = useCounterStore()
    const toggle = computed(() => store.toggle)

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

    const getStatusClass = (status: string) => {
        switch (status) {
            case '通过':
                return 'green'
            case '待审核':
                return 'orange'
            case '禁用':
                return 'red'
            default:
                return ''
        }
    }

    return {
        filters,
        commentList,
        toggle,
        hasSelected,
        tableLoading,
        state,
        open,
        text,
        name,
        title,
        columns,
        getStatusClass,
        start,
        handReset,
        handSearch,
        refreshComment,
        handleView,
        handleOpen,
        onSelectChange,
        onDelete,
        handSwitch,
        getCommentList,
        paginationInfo,
    }
}